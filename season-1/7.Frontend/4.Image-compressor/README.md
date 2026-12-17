# Image Compressor

Compress images from the terminal or a local web UI. Uses `sharp` (libvips) with TinyPNG and CloudConvert level settings: mozjpeg for JPEG, libimagequant palette for PNG, libwebp for WebP and AVIF via libaom.

Every image produces a same-size compressed file plus mobile, tablet and desktop sizes.

## Setup

```
cd season-1/7.Frontend/3.Image-compressor
pnpm install
pnpm build
```

## CLI

Interactive:

```
pnpm start
```

Asks for path, output folder, format, quality and resize.

With flags:

```
pnpm start --input ./images --out ./out --format webp --quality balanced --resize none
```

| Flag | Values | Default |
|---|---|---|
| `-i, --input` | image file or folder | prompt |
| `-o, --out` | output folder | `./out` |
| `-f, --format` | `auto`, `webp`, `jpeg`, `png`, `avif` | `auto` |
| `-q, --quality` | `small`, `balanced`, `high` | `balanced` |
| `-r, --resize` | `none`, `maxWidth:1200`, `maxHeight:800`, `percent:50` | `none` |
| `-y, --yes` | no prompts, use defaults for missing flags | off |

Dev run without build: `pnpm dev --input ./images`.

## Web UI

```
pnpm ui
```

Open http://localhost:4317. Drag images or a folder, pick format, quality and resize, then Compress. Download files one by one or all as a zip. Files stay in memory and never leave the machine.

## Output

```
out/
├── compressed/hero.webp     same size, chosen format
├── mobile/hero.webp         480px wide
├── tablet/hero.webp         768px wide
├── desktop/hero.webp        1440px wide
└── .compress-state.json     dedupe state
```

- Input folder structure is copied, so `home/hero.png` becomes `compressed/home/hero.webp`.
- Images already narrower than a device width are skipped for that device and shown as skipped in the report.
- Images are never enlarged and source files are never modified.
- Metadata (EXIF, GPS) is stripped.

## Duplicate and rerun logic

The tool never redoes work that is already done.

- Each output has a state entry in `.compress-state.json` with source mtime, source size, options signature and output size.
- On rerun, if the source file is unchanged and options match, the file is reused and shown as `cached`.
- If options change or the source file changes, only the affected outputs are recompressed.
- If an output exists without a state entry, its mtime is compared with the source. Newer output is treated as up to date.

## Quality presets

| Preset | WebP | JPEG | PNG palette | AVIF |
|---|---|---|---|---|
| small | 72 | 70 | 72 | 45 |
| balanced | 82 | 80 | 85 | 55 |
| high | 90 | 88 | 95 | 65 |

WebP uses quality, effort 6, alpha quality 100 and smart subsampling, which matches CloudConvert's libwebp output.

## Scripts

| Command | Does |
|---|---|
| `pnpm dev` | run CLI from source |
| `pnpm start` | run CLI from `dist` |
| `pnpm ui` | run web UI server from source |
| `pnpm ui:prod` | run web UI server from `dist` |
| `pnpm build` | build CLI and server into `dist` |
| `pnpm typecheck` | TypeScript check |
