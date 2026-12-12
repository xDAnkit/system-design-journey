#!/usr/bin/env node
/**
 * Read only structure check.
 * Run from the app root: pnpm check:structure
 *
 * Checks layer import direction, file suffixes, barrels,
 * hex colors in style files, and registry coverage.
 * Styles are CSS Modules: X.Styles.module.css.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'

const root = process.cwd()
const src = join(root, 'src')
const errors = []
const notes = []

if (!existsSync(src)) {
  console.log('no src folder, nothing to check')
  process.exit(0)
}

const COMPONENT_LAYERS = ['atoms', 'molecules', 'organisms', 'templates']

const FORBIDDEN = {
  atoms: [/^@\/components\/(molecules|organisms|templates|pages)/, /^@\/services/, /^@\/store/, /^@\/context/],
  molecules: [/^@\/components\/(organisms|templates|pages)/, /^@\/services/, /^@\/store/],
  organisms: [/^@\/components\/(templates|pages)/, /^@\/services/, /^@\/store/],
  templates: [/^@\/components\/pages/, /^@\/services/, /^@\/store/],
  services: [/^@\/components/, /^@\/store/],
}

const HEX = /#[0-9a-fA-F]{3,8}\b/
const IMPORT_FROM = /from\s+['"]([^'"]+)['"]/g

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else out.push(path)
  }
  return out
}

function layerOf(file) {
  const parts = relative(src, file).split('/')
  if (parts[0] === 'components') {
    if (parts[1] === 'pages') return 'pages'
    if (COMPONENT_LAYERS.includes(parts[1])) return parts[1]
  }
  if (parts[0] === 'services') return 'services'
  return null
}

function checkComponentFolder(dir) {
  const name = basename(dir)
  const label = relative(root, dir)
  const files = readdirSync(dir)

  if (!existsSync(join(dir, 'index.ts'))) {
    errors.push(`${label}: missing index.ts`)
  }

  if (!existsSync(join(dir, `${name}.Styles.module.css`))) {
    errors.push(`${label}: missing ${name}.Styles.module.css`)
  }

  const components = files.filter((file) => /\.Component\.tsx?$/.test(file))
  if (components.length === 0) {
    errors.push(`${label}: missing ${name}.Component.tsx`)
  }

  for (const file of files) {
    const match = file.match(/^(.*)\.(Component|Styles|Types|Tests)\./)
    if (match && match[1] !== name) {
      errors.push(`${label}: prefix ${match[1]} does not match folder ${name}`)
    }
  }
}

function checkPageFolder(dir) {
  const name = basename(dir)
  const label = relative(root, dir)

  if (!existsSync(join(dir, 'index.ts'))) {
    errors.push(`${label}: missing index.ts`)
  }

  if (!existsSync(join(dir, `${name}.Layout.tsx`))) {
    errors.push(`${label}: missing ${name}.Layout.tsx`)
  }

  if (!existsSync(join(dir, `${name}.Styles.module.css`))) {
    errors.push(`${label}: missing ${name}.Styles.module.css`)
  }
}

for (const layer of COMPONENT_LAYERS) {
  const dir = join(src, 'components', layer)
  if (!existsSync(dir)) continue
  for (const name of readdirSync(dir)) {
    const child = join(dir, name)
    if (statSync(child).isDirectory()) checkComponentFolder(child)
  }
}

const pagesDir = join(src, 'components', 'pages')
if (existsSync(pagesDir)) {
  const layoutFiles = walk(pagesDir).filter((file) => /\.Layout\.tsx$/.test(file))
  for (const file of layoutFiles) {
    checkPageFolder(dirname(file))
  }
  const componentFiles = walk(pagesDir).filter((file) => /\.Component\.tsx$/.test(file))
  for (const file of componentFiles) {
    checkComponentFolder(dirname(file))
  }
}

const files = walk(src)

for (const file of files) {
  if (!/\.(ts|tsx)$/.test(file)) continue
  const label = relative(root, file)
  const source = readFileSync(file, 'utf8')
  const layer = layerOf(file)

  if (layer && FORBIDDEN[layer]) {
    for (const match of source.matchAll(IMPORT_FROM)) {
      const spec = match[1]
      if (FORBIDDEN[layer].some((rule) => rule.test(spec))) {
        errors.push(`${label}: ${layer} must not import ${spec}`)
      }
      if (layer === 'pages' && spec.startsWith('@/components/pages/')) {
        errors.push(`${label}: page must not import another page (${spec})`)
      }
    }
  }

  if (/\.Styles\.(ts|module\.css)$/.test(file)) {
    const hit = source.match(HEX)
    if (hit) errors.push(`${label}: hex color ${hit[0]}, use a token`)
  }
}

const registry = join(root, 'docs', '04-components.md')
if (existsSync(registry)) {
  const text = readFileSync(registry, 'utf8')
  for (const layer of COMPONENT_LAYERS) {
    const dir = join(src, 'components', layer)
    if (!existsSync(dir)) continue
    for (const name of readdirSync(dir)) {
      if (!statSync(join(dir, name)).isDirectory()) continue
      if (!text.includes(name)) errors.push(`docs/04-components.md: no row for ${layer}/${name}`)
    }
  }
} else {
  notes.push('docs/04-components.md not created yet, registry check skipped')
}

for (const note of notes) console.log(`note ${note}`)

if (errors.length > 0) {
  console.error(`structure check failed, ${errors.length} issue(s)`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(`structure check passed, ${files.length} files scanned`)
