import { cpus } from 'node:os'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { compressImage } from './compress.ts'
import { scanInput } from './scan.ts'
import { loadState, saveState } from './state.ts'
import type { CompressOptions, ImageResult } from './types.ts'

export interface RunOptions {
  input: string
  outDir: string
  options: CompressOptions
  useState?: boolean
  concurrency?: number
  onProgress?: (done: number, total: number, result: ImageResult) => void
}

export interface RunSummary {
  outDir: string
  total: number
  results: ImageResult[]
}

export async function runCompress(run: RunOptions): Promise<RunSummary> {
  const outDir = resolve(run.outDir)
  mkdirSync(outDir, { recursive: true })
  const files = scanInput(run.input, outDir)
  const useState = run.useState !== false
  const state = useState ? loadState(outDir) : {}
  const limit = Math.max(1, run.concurrency ?? Math.min(4, cpus().length))

  const results: ImageResult[] = new Array(files.length)
  let next = 0
  let done = 0

  async function worker(): Promise<void> {
    while (next < files.length) {
      const index = next++
      const file = files[index]
      try {
        results[index] = await compressImage(file.abs, file.rel, run.options, { outDir, state, useState })
      } catch (err) {
        results[index] = {
          input: file.rel,
          originalSize: 0,
          outputs: [],
          error: err instanceof Error ? err.message : String(err),
        }
      }
      done++
      run.onProgress?.(done, files.length, results[index])
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, files.length || 1) }, () => worker()))
  if (useState) saveState(outDir, state)

  return { outDir, total: files.length, results }
}
