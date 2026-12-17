/**
 * Post-build compression: writes a .gz and a .br sibling next to every
 * HTML, CSS, JS, JSON, SVG, TXT and XML file in dist.
 * Static servers can then send the precompressed file directly.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  brotliCompressSync,
  constants as zlibConstants,
  gzipSync,
} from "node:zlib";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const DIST = join(ROOT, "dist");
const TEXT_EXTENSIONS = new Set([
  ".html",
  ".css",
  ".js",
  ".mjs",
  ".json",
  ".svg",
  ".txt",
  ".xml",
]);

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}

if (!statSync(DIST, { throwIfNoEntry: false })) {
  console.error("dist folder not found. Run vite build first.");
  process.exit(1);
}

const files = walk(DIST).filter((file) =>
  TEXT_EXTENSIONS.has(extname(file).toLowerCase()),
);

let rawTotal = 0;
let gzipTotal = 0;
let brotliTotal = 0;
const rows = [];

for (const file of files) {
  const raw = readFileSync(file);
  const gzip = gzipSync(raw, { level: zlibConstants.Z_BEST_COMPRESSION });
  const brotli = brotliCompressSync(raw, {
    params: {
      [zlibConstants.BROTLI_PARAM_QUALITY]:
        zlibConstants.BROTLI_MAX_QUALITY,
      [zlibConstants.BROTLI_PARAM_MODE]: zlibConstants.BROTLI_MODE_TEXT,
    },
  });

  writeFileSync(`${file}.gz`, gzip);
  writeFileSync(`${file}.br`, brotli);

  rawTotal += raw.length;
  gzipTotal += gzip.length;
  brotliTotal += brotli.length;

  if (raw.length >= 10 * 1024) {
    rows.push({
      file: relative(DIST, file),
      raw: raw.length,
      gzip: gzip.length,
      brotli: brotli.length,
    });
  }
}

rows.sort((a, b) => b.raw - a.raw);
for (const row of rows.slice(0, 10)) {
  const gzipPct = Math.round((1 - row.gzip / row.raw) * 100);
  const brotliPct = Math.round((1 - row.brotli / row.raw) * 100);
  console.log(
    `  ${row.file}: ${row.raw} B -> gzip ${row.gzip} B (-${gzipPct}%), br ${row.brotli} B (-${brotliPct}%)`,
  );
}

const gzipPct = rawTotal ? Math.round((1 - gzipTotal / rawTotal) * 100) : 0;
const brotliPct = rawTotal
  ? Math.round((1 - brotliTotal / rawTotal) * 100)
  : 0;

console.log(
  `Compressed ${files.length} files: raw ${rawTotal} B -> gzip ${gzipTotal} B (-${gzipPct}%), br ${brotliTotal} B (-${brotliPct}%)`,
);
