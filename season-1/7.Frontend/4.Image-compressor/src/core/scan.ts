import { readdirSync, statSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { IMAGE_EXTENSIONS } from './types.ts'

export interface SourceFile {
  abs: string
  rel: string
}

// Input can be one file or a folder. Folder structure is kept as relative path.
export function scanInput(inputPath: string, outDir: string): SourceFile[] {
  const abs = resolve(inputPath)
  const stat = statSync(abs)
  const outAbs = resolve(outDir)
  if (stat.isFile()) {
    return [{ abs, rel: basename(abs) }]
  }
  if (!stat.isDirectory()) {
    throw new Error(`Input is not a file or folder: ${inputPath}`)
  }
  const files: SourceFile[] = []
  walk(abs, '', outAbs, files)
  return files.sort((a, b) => a.rel.localeCompare(b.rel))
}

function walk(root: string, relDir: string, outAbs: string, out: SourceFile[]): void {
  const dir = relDir ? join(root, relDir) : root
  if (resolve(dir) === outAbs) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const rel = relDir ? join(relDir, entry.name) : entry.name
    const abs = join(root, rel)
    if (entry.isDirectory()) {
      walk(root, rel, outAbs, out)
    } else if (entry.isFile() && IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      out.push({ abs, rel })
    }
  }
}
