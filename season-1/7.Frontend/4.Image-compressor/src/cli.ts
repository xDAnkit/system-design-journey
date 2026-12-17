import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import * as p from '@clack/prompts'
import pc from 'picocolors'
import { runCompress } from './core/run.ts'
import type { CompressOptions, ImageResult, OutputFormat, QualityPreset, ResizeKind } from './core/types.ts'

interface CliArgs {
  input?: string
  out?: string
  format?: OutputFormat
  quality?: QualityPreset
  resize?: string
  yes: boolean
  help: boolean
}

const HELP = `image-compressor

Usage:
  image-compressor                        interactive mode
  image-compressor --input <path> [options]

Options:
  -i, --input <path>       image file or folder
  -o, --out <dir>          output folder (default ./out)
  -f, --format <name>      auto | webp | jpeg | png | avif (default auto)
  -q, --quality <preset>   small | balanced | high (default balanced)
  -r, --resize <spec>      none | maxWidth:1200 | maxHeight:800 | percent:50
  -y, --yes                no prompts, use defaults for missing options
  -h, --help               show this help
`

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { yes: false, help: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const next = () => argv[++i]
    if (a === '-i' || a === '--input') args.input = next()
    else if (a === '-o' || a === '--out') args.out = next()
    else if (a === '-f' || a === '--format') args.format = next() as OutputFormat
    else if (a === '-q' || a === '--quality') args.quality = next() as QualityPreset
    else if (a === '-r' || a === '--resize') args.resize = next()
    else if (a === '-y' || a === '--yes') args.yes = true
    else if (a === '-h' || a === '--help') args.help = true
  }
  return args
}

function parseResize(spec: string | undefined): CompressOptions['resize'] {
  if (!spec || spec === 'none') return { kind: 'none' }
  const [kind, raw] = spec.split(':')
  const value = Number(raw)
  if (!['maxWidth', 'maxHeight', 'percent'].includes(kind) || !value || value <= 0) {
    throw new Error(`Bad resize value: ${spec}. Use none, maxWidth:1200, maxHeight:800 or percent:50`)
  }
  return { kind: kind as ResizeKind, value }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function savedPercent(original: number, size: number): string {
  if (!original || !size) return ''
  const pct = Math.round((1 - size / original) * 100)
  return pct >= 0 ? `${pct}%` : `+${Math.abs(pct)}%`
}

async function askInteractive(args: CliArgs): Promise<{ input: string; outDir: string; options: CompressOptions } | null> {
  p.intro(pc.bgCyan(pc.black(' image compressor ')))

  let input = args.input
  if (!input) {
    const answer = await p.text({
      message: 'Image file or folder path',
      placeholder: './images',
      validate: (v) => (!v || !existsSync(resolve(v)) ? 'Path does not exist' : undefined),
    })
    if (p.isCancel(answer)) return null
    input = answer
  }

  const outAnswer = await p.text({
    message: 'Output folder',
    initialValue: args.out ?? './out',
    defaultValue: './out',
  })
  if (p.isCancel(outAnswer)) return null
  const outDir = outAnswer || './out'

  const formatAnswer = args.format ? args.format : await p.select({
    message: 'Format',
    initialValue: 'auto',
    options: [
      { value: 'auto', label: 'Auto', hint: 'smallest of WebP, AVIF, JPEG/PNG' },
      { value: 'webp', label: 'WebP', hint: 'CloudConvert level' },
      { value: 'jpeg', label: 'JPEG' },
      { value: 'png', label: 'PNG' },
      { value: 'avif', label: 'AVIF' },
    ],
  })
  if (p.isCancel(formatAnswer)) return null

  const qualityAnswer = args.quality ? args.quality : await p.select({
    message: 'Quality',
    initialValue: 'balanced',
    options: [
      { value: 'small', label: 'Small', hint: 'smallest file' },
      { value: 'balanced', label: 'Balanced', hint: 'visually lossless' },
      { value: 'high', label: 'High', hint: 'best look' },
    ],
  })
  if (p.isCancel(qualityAnswer)) return null

  let resize: CompressOptions['resize']
  if (args.resize) {
    resize = parseResize(args.resize)
  } else {
    const kind = await p.select({
      message: 'Resize',
      initialValue: 'none',
      options: [
        { value: 'none', label: 'No resize' },
        { value: 'maxWidth', label: 'Max width' },
        { value: 'maxHeight', label: 'Max height' },
        { value: 'percent', label: 'Scale by percent' },
      ],
    })
    if (p.isCancel(kind)) return null
    if (kind === 'none') {
      resize = { kind: 'none' }
    } else {
      const value = await p.text({
        message: kind === 'percent' ? 'Percent (1-100)' : 'Pixels',
        validate: (v) => {
          const n = Number(v)
          if (!n || n <= 0 || !Number.isFinite(n)) return 'Enter a number above 0'
          if (kind === 'percent' && n > 100) return 'Percent must be 100 or less'
        },
      })
      if (p.isCancel(value)) return null
      resize = { kind: kind as ResizeKind, value: Number(value) }
    }
  }

  return {
    input,
    outDir,
    options: {
      format: formatAnswer as OutputFormat,
      quality: qualityAnswer as QualityPreset,
      resize,
    },
  }
}

function printReport(results: ImageResult[]): void {
  const headers = ['FILE', 'OUTPUT', 'FILE PATH', 'SIZE', 'SAVED', 'STATUS']
  const rows: string[][] = []
  let totalSaved = 0

  for (const r of results) {
    if (r.error) {
      rows.push([r.input, '-', '-', '-', '-', `error: ${r.error}`])
      continue
    }
    r.outputs.forEach((o, idx) => {
      const saved = o.status === 'done' || o.status === 'cached'
      if (saved && o.label === 'compressed') totalSaved += r.originalSize - o.size
      rows.push([
        idx === 0 ? r.input : '',
        o.label,
        o.status === 'skipped' ? '-' : o.relativePath,
        o.status === 'skipped' ? '-' : formatBytes(o.size),
        saved ? savedPercent(r.originalSize, o.size) : '-',
        o.status === 'skipped' ? `skipped (${o.note ?? 'too small'})` : o.status,
      ])
    })
  }

  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)))
  const line = (cells: string[]) => cells.map((c, i) => c.padEnd(widths[i])).join('  ')
  console.log('')
  console.log(pc.bold(line(headers)))
  console.log(pc.dim(widths.map((w) => '-'.repeat(w)).join('  ')))
  for (const r of rows) console.log(line(r))
  console.log('')
  console.log(pc.green(`Total saved: ${formatBytes(Math.max(0, totalSaved))}`))
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(HELP)
    return
  }

  const interactive = !args.input || (!args.yes && process.stdin.isTTY && !hasAllFlags(args))
  let input: string
  let outDir: string
  let options: CompressOptions

  if (interactive) {
    const answers = await askInteractive(args)
    if (!answers) {
      p.cancel('Cancelled')
      process.exit(0)
    }
    input = answers.input
    outDir = answers.outDir
    options = answers.options
    p.log.info(`Output: ${resolve(outDir)}`)
  } else {
    input = args.input!
    outDir = args.out ?? './out'
    options = {
      format: args.format ?? 'auto',
      quality: args.quality ?? 'balanced',
      resize: parseResize(args.resize),
    }
  }

  if (!existsSync(resolve(input))) throw new Error(`Input not found: ${input}`)

  const spin = interactive ? p.spinner() : null
  spin?.start('Compressing')
  const summary = await runCompress({
    input,
    outDir,
    options,
    onProgress: (done, total, result) => {
      spin?.message(`Compressing ${done}/${total} ${result.input}`)
    },
  })
  spin?.stop(`Done, ${summary.total} image${summary.total === 1 ? '' : 's'}`)

  printReport(summary.results)
  console.log(pc.dim(`Output folder: ${summary.outDir}`))
  if (interactive) p.outro('Finished')
}

function hasAllFlags(args: CliArgs): boolean {
  return Boolean(args.out && args.format && args.quality && args.resize)
}

main().catch((err) => {
  console.error(pc.red(err instanceof Error ? err.message : String(err)))
  process.exit(1)
})
