import type { Stats } from 'node:fs'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const STATE_FILE = '.compress-state.json'

export interface StateEntry {
  srcMtimeMs: number
  srcSize: number
  sig: string
  outSize: number
}

export type StateMap = Record<string, StateEntry>

export function statePath(outDir: string): string {
  return join(outDir, STATE_FILE)
}

export function loadState(outDir: string): StateMap {
  const path = statePath(outDir)
  if (!existsSync(path)) return {}
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8'))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveState(outDir: string, state: StateMap): void {
  writeFileSync(statePath(outDir), JSON.stringify(state, null, 2))
}

// Decide if an existing output can be reused, so a rerun never redoes work.
// A file is reusable when the source is unchanged and the options match.
export function findCachedOutput(
  state: StateMap,
  outDir: string,
  candidates: string[],
  sig: string,
  src: Stats,
): string | null {
  for (const rel of candidates) {
    const abs = join(outDir, rel)
    if (!existsSync(abs)) continue
    const prev = state[rel]
    if (prev) {
      if (prev.sig === sig && prev.srcMtimeMs === src.mtimeMs && prev.srcSize === src.size) {
        return rel
      }
      continue
    }
    // No state entry yet for this file. Fall back to time compare.
    const outStat = statSync(abs)
    if (outStat.size > 0 && outStat.mtimeMs >= src.mtimeMs) {
      state[rel] = { srcMtimeMs: src.mtimeMs, srcSize: src.size, sig, outSize: outStat.size }
      return rel
    }
  }
  return null
}
