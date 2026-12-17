import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Busboy from 'busboy'
import { zipSync } from 'fflate'
import { compressBuffer, type MemoryOutput } from './core/compress.ts'
import { IMAGE_EXTENSIONS, type CompressOptions, type OutputFormat, type QualityPreset, type ResizeKind } from './core/types.ts'

const PUBLIC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../public')
const PORT = Number(process.env.PORT) || 4317

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

const OUTPUT_MIME: Record<string, string> = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.avif': 'image/avif',
}

interface UploadedFile {
  name: string
  buffer: Buffer
}

interface Job {
  outputs: { path: string; data: Buffer }[]
  createdAt: number
}

const jobs = new Map<string, Job>()

interface ApiOutput {
  label: string
  path: string
  size: number
  width: number
  height: number
  status: string
  note?: string
  index: number
}

interface ApiResult {
  name: string
  originalSize: number
  error?: string
  outputs: ApiOutput[]
}

function parseUpload(req: IncomingMessage): Promise<{ fields: Record<string, string>; files: UploadedFile[] }> {
  return new Promise((resolvePromise, reject) => {
    const bb = Busboy({ headers: req.headers, limits: { fileSize: 50 * 1024 * 1024, files: 60 } })
    const fields: Record<string, string> = {}
    const files: UploadedFile[] = []
    const pending: Promise<void>[] = []

    bb.on('field', (name, value) => {
      fields[name] = value
    })
    bb.on('file', (_name, stream, info) => {
      const chunks: Buffer[] = []
      pending.push(
        new Promise((done, failed) => {
          stream.on('data', (c: Buffer) => chunks.push(c))
          stream.on('limit', () => failed(new Error(`File too large: ${info.filename}`)))
          stream.on('error', failed)
          stream.on('end', () => {
            files.push({ name: basename(info.filename || 'image'), buffer: Buffer.concat(chunks) })
            done()
          })
        }),
      )
    })
    bb.on('error', reject)
    bb.on('close', async () => {
      try {
        await Promise.all(pending)
        resolvePromise({ fields, files })
      } catch (err) {
        reject(err)
      }
    })
    req.pipe(bb)
  })
}

function readOptions(fields: Record<string, string>): CompressOptions {
  const format = (fields.format || 'auto') as OutputFormat
  const quality = (fields.quality || 'balanced') as QualityPreset
  const resizeKind = (fields.resizeKind || 'none') as ResizeKind
  const resizeValue = Number(fields.resizeValue)
  const resize =
    resizeKind !== 'none' && Number.isFinite(resizeValue) && resizeValue > 0
      ? { kind: resizeKind, value: resizeValue }
      : { kind: 'none' as ResizeKind }
  if (!['auto', 'webp', 'jpeg', 'png', 'avif'].includes(format)) throw new Error(`Bad format: ${format}`)
  if (!['small', 'balanced', 'high'].includes(quality)) throw new Error(`Bad quality: ${quality}`)
  if (!['none', 'maxWidth', 'maxHeight', 'percent'].includes(resizeKind)) throw new Error(`Bad resize: ${resizeKind}`)
  return { format, quality, resize }
}

function uniqueName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name)
    return name
  }
  const ext = extname(name)
  const stem = basename(name, ext)
  let i = 2
  while (used.has(`${stem}-${i}${ext}`)) i++
  const next = `${stem}-${i}${ext}`
  used.add(next)
  return next
}

async function handleCompress(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const { fields, files } = await parseUpload(req)
  if (files.length === 0) {
    sendJson(res, 400, { error: 'No files received' })
    return
  }
  const options = readOptions(fields)
  const id = randomUUID()
  const job: Job = { outputs: [], createdAt: Date.now() }
  const results: ApiResult[] = []
  const usedNames = new Set<string>()

  let cursor = 0
  async function worker(): Promise<void> {
    while (cursor < files.length) {
      const file = files[cursor++]
      const name = uniqueName(file.name, usedNames)
      const ext = extname(name).toLowerCase()
      if (!IMAGE_EXTENSIONS.has(ext)) {
        results.push({ name, originalSize: file.buffer.length, outputs: [], error: 'Unsupported image type' })
        continue
      }
      try {
        const { outputs } = await compressBuffer(file.buffer, name, options)
        const mapped: ApiOutput[] = outputs.map((o: MemoryOutput) => {
          let index = -1
          if (o.status === 'done' && o.data) {
            index = job.outputs.push({ path: o.relativePath, data: o.data }) - 1
          }
          return {
            label: o.label,
            path: o.relativePath,
            size: o.size,
            width: o.width,
            height: o.height,
            status: o.status,
            note: o.note,
            index,
          }
        })
        results.push({ name, originalSize: file.buffer.length, outputs: mapped })
      } catch (err) {
        results.push({
          name,
          originalSize: file.buffer.length,
          outputs: [],
          error: err instanceof Error ? err.message : 'Could not compress image',
        })
      }
    }
  }
  await Promise.all([worker(), worker()])

  jobs.set(id, job)
  sendJson(res, 200, { id, results, zipUrl: `/api/zip/${id}` })
}

function sendJson(res: ServerResponse, status: number, data: unknown): void {
  const body = JSON.stringify(data)
  res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) })
  res.end(body)
}

function handleDownload(id: string, index: number, res: ServerResponse): void {
  const output = jobs.get(id)?.outputs[index]
  if (!output) {
    sendJson(res, 404, { error: 'File not found' })
    return
  }
  const body = output.data
  res.writeHead(200, {
    'Content-Type': OUTPUT_MIME[extname(output.path)] || 'application/octet-stream',
    'Content-Length': body.length,
    'Content-Disposition': `attachment; filename="${basename(output.path)}"`,
  })
  res.end(body)
}

function handleZip(id: string, res: ServerResponse): void {
  const job = jobs.get(id)
  if (!job || job.outputs.length === 0) {
    sendJson(res, 404, { error: 'Nothing to download' })
    return
  }
  const entries: Record<string, Uint8Array> = {}
  for (const o of job.outputs) entries[o.path] = new Uint8Array(o.data)
  const zipped = zipSync(entries, { level: 0 })
  const body = Buffer.from(zipped)
  res.writeHead(200, {
    'Content-Type': 'application/zip',
    'Content-Length': body.length,
    'Content-Disposition': 'attachment; filename="compressed-images.zip"',
  })
  res.end(body)
}

function serveStatic(pathname: string, res: ServerResponse): void {
  const name = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '')
  if (name.includes('/') || name.includes('..')) {
    sendJson(res, 404, { error: 'Not found' })
    return
  }
  const file = join(PUBLIC_DIR, name)
  if (!existsSync(file)) {
    sendJson(res, 404, { error: 'Not found' })
    return
  }
  const body = readFileSync(file)
  res.writeHead(200, { 'Content-Type': MIME[extname(name)] || 'application/octet-stream', 'Content-Length': body.length })
  res.end(body)
}

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const path = url.pathname

  if (req.method === 'POST' && path === '/api/compress') {
    handleCompress(req, res).catch((err) => {
      sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) })
    })
    return
  }
  if (req.method === 'GET' && path.startsWith('/api/download/')) {
    const [, , , id, index] = path.split('/')
    handleDownload(id, Number(index), res)
    return
  }
  if (req.method === 'GET' && path.startsWith('/api/zip/')) {
    const [, , , id] = path.split('/')
    handleZip(id, res)
    return
  }
  if (req.method === 'GET') {
    serveStatic(path, res)
    return
  }
  sendJson(res, 405, { error: 'Method not allowed' })
})

// Drop finished jobs after 30 minutes to free memory.
setInterval(() => {
  const cutoff = Date.now() - 30 * 60 * 1000
  for (const [id, job] of jobs) if (job.createdAt < cutoff) jobs.delete(id)
}, 5 * 60 * 1000).unref()

server.listen(PORT, () => {
  console.log(`Image Compressor UI running at http://localhost:${PORT}`)
})
