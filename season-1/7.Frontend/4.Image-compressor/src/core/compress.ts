import { statSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join } from 'node:path'
import sharp from 'sharp'
import { findCachedOutput, type StateMap } from './state.ts'
import {
  DEVICES,
  FORMAT_EXT,
  QUALITY_MAP,
  type CompressOptions,
  type ConcreteFormat,
  type ImageResult,
  type OutputResult,
  type VariantLabel,
} from './types.ts'

export interface Encoded {
  data: Buffer
  width: number
  height: number
  format: ConcreteFormat
}

export interface CompressContext {
  outDir: string
  state: StateMap
  useState: boolean
}

export interface MemoryOutput {
  label: VariantLabel
  relativePath: string
  size: number
  width: number
  height: number
  status: 'done' | 'skipped'
  note?: string
  data?: Buffer
}

// Encode one variant with TinyPNG and CloudConvert level settings.
async function encode(
  buffer: Buffer,
  width: number | undefined,
  format: ConcreteFormat,
  quality: number,
): Promise<Encoded> {
  let p = sharp(buffer).rotate()
  if (width) p = p.resize({ width, withoutEnlargement: true })
  switch (format) {
    case 'webp':
      // Same engine as CloudConvert png-to-webp: libwebp.
      p = p.webp({ quality, effort: 6, alphaQuality: 100, smartSubsample: true })
      break
    case 'jpeg':
      p = p.flatten({ background: '#ffffff' }).jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:2:0' })
      break
    case 'png':
      // Palette mode with quality uses libimagequant, same class as TinyPNG.
      p = p.png({ palette: true, quality, effort: 10, compressionLevel: 9, adaptiveFiltering: true })
      break
    case 'avif':
      p = p.avif({ quality, effort: 4 })
      break
  }
  const { data, info } = await p.toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height, format }
}

// Auto picks the smallest result among sensible formats for this image.
async function encodeVariant(
  buffer: Buffer,
  width: number | undefined,
  options: CompressOptions,
  hasAlpha: boolean,
): Promise<Encoded> {
  const q = QUALITY_MAP[options.quality]
  if (options.format !== 'auto') {
    const format = options.format
    return encode(buffer, width, format, q[format])
  }
  const candidates: ConcreteFormat[] = ['webp', 'avif', hasAlpha ? 'png' : 'jpeg']
  let best: Encoded | null = null
  for (const format of candidates) {
    const result = await encode(buffer, width, format, q[format])
    if (!best || result.data.length < best.data.length) best = result
  }
  return best!
}

function candidatePaths(label: VariantLabel, rel: string, format: CompressOptions['format']): { paths: string[]; baseNoExt: string } {
  const ext = extname(rel)
  const dir = dirname(rel)
  const stem = basename(rel, ext)
  const baseNoExt = join(label, dir === '.' ? '' : dir, stem)
  const formats: ConcreteFormat[] = format === 'auto' ? ['webp', 'jpeg', 'png', 'avif'] : [format]
  return { paths: formats.map((f) => `${baseNoExt}.${FORMAT_EXT[f]}`), baseNoExt }
}

function scaledWidth(
  width: number,
  height: number,
  options: CompressOptions,
  deviceWidth?: number,
): number {
  const { resize } = options
  let factor = 1
  if (resize.kind === 'maxWidth' && resize.value) factor = Math.min(1, resize.value / width)
  if (resize.kind === 'maxHeight' && resize.value) factor = Math.min(1, resize.value / height)
  if (resize.kind === 'percent' && resize.value) factor = Math.min(1, resize.value / 100)
  let target = Math.round(width * factor)
  if (deviceWidth) target = Math.min(target, deviceWidth)
  return Math.max(1, target)
}

function sigFor(options: CompressOptions, label: VariantLabel): string {
  return [options.format, options.quality, options.resize.kind, options.resize.value ?? '', label].join('|')
}

interface VariantPlan {
  label: VariantLabel
  sig: string
  paths: string[]
  baseNoExt: string
  targetWidth?: number
  skipped?: { width: number; height: number; note: string; path: string }
}

function planVariants(width: number, height: number, rel: string, options: CompressOptions): VariantPlan[] {
  const variants: { label: VariantLabel; deviceWidth?: number }[] = [
    { label: 'compressed' },
    ...DEVICES.map((d) => ({ label: d.name as VariantLabel, deviceWidth: d.width })),
  ]
  return variants.map((variant) => {
    const { paths, baseNoExt } = candidatePaths(variant.label, rel, options.format)
    const sig = sigFor(options, variant.label)
    const targetWidth = scaledWidth(width, height, options, variant.deviceWidth)
    if (variant.deviceWidth && targetWidth >= width) {
      return {
        label: variant.label,
        sig,
        paths,
        baseNoExt,
        skipped: {
          width,
          height,
          note: `image is ${width}px, fits ${variant.deviceWidth}px`,
          path: paths[0],
        },
      }
    }
    return { label: variant.label, sig, paths, baseNoExt, targetWidth: targetWidth < width ? targetWidth : undefined }
  })
}

export async function compressImage(
  abs: string,
  rel: string,
  options: CompressOptions,
  ctx: CompressContext,
): Promise<ImageResult> {
  const src = statSync(abs)
  const buffer = await readFile(abs)
  const meta = await sharp(buffer).metadata()
  const width = meta.width ?? 0
  const height = meta.height ?? 0
  const hasAlpha = Boolean(meta.hasAlpha)
  if (!width || !height) {
    return { input: rel, originalSize: src.size, outputs: [], error: 'Could not read image size' }
  }

  const outputs: OutputResult[] = []
  for (const plan of planVariants(width, height, rel, options)) {
    if (plan.skipped) {
      outputs.push({
        label: plan.label,
        relativePath: plan.skipped.path,
        size: 0,
        width: plan.skipped.width,
        height: plan.skipped.height,
        status: 'skipped',
        note: plan.skipped.note,
      })
      continue
    }

    if (ctx.useState) {
      const cachedRel = findCachedOutput(ctx.state, ctx.outDir, plan.paths, plan.sig, src)
      if (cachedRel) {
        const cachedAbs = join(ctx.outDir, cachedRel)
        const info = await sharp(cachedAbs).metadata()
        outputs.push({
          label: plan.label,
          relativePath: cachedRel,
          size: statSync(cachedAbs).size,
          width: info.width ?? 0,
          height: info.height ?? 0,
          status: 'cached',
        })
        continue
      }
    }

    const encoded = await encodeVariant(buffer, plan.targetWidth, options, hasAlpha)
    const outRel = `${plan.baseNoExt}.${FORMAT_EXT[encoded.format]}`
    const outAbs = join(ctx.outDir, outRel)
    await mkdir(dirname(outAbs), { recursive: true })
    await writeFile(outAbs, encoded.data)
    if (ctx.useState) {
      ctx.state[outRel] = {
        srcMtimeMs: src.mtimeMs,
        srcSize: src.size,
        sig: plan.sig,
        outSize: encoded.data.length,
      }
    }
    outputs.push({
      label: plan.label,
      relativePath: outRel,
      size: encoded.data.length,
      width: encoded.width,
      height: encoded.height,
      status: 'done',
    })
  }

  return { input: rel, originalSize: src.size, outputs }
}

// In-memory compress for the web UI. No disk writes, no state.
export async function compressBuffer(
  buffer: Buffer,
  rel: string,
  options: CompressOptions,
): Promise<{ outputs: MemoryOutput[] }> {
  const meta = await sharp(buffer).metadata()
  const width = meta.width ?? 0
  const height = meta.height ?? 0
  const hasAlpha = Boolean(meta.hasAlpha)
  if (!width || !height) throw new Error('Could not read image size')

  const outputs: MemoryOutput[] = []
  for (const plan of planVariants(width, height, rel, options)) {
    if (plan.skipped) {
      outputs.push({
        label: plan.label,
        relativePath: plan.skipped.path,
        size: 0,
        width: plan.skipped.width,
        height: plan.skipped.height,
        status: 'skipped',
        note: plan.skipped.note,
      })
      continue
    }
    const encoded = await encodeVariant(buffer, plan.targetWidth, options, hasAlpha)
    outputs.push({
      label: plan.label,
      relativePath: `${plan.baseNoExt}.${FORMAT_EXT[encoded.format]}`,
      size: encoded.data.length,
      width: encoded.width,
      height: encoded.height,
      status: 'done',
      data: encoded.data,
    })
  }
  return { outputs }
}
