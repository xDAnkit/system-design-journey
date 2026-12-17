const $ = (id) => document.getElementById(id)

const dropzone = $('dropzone')
const fileInput = $('fileInput')
const folderInput = $('folderInput')
const folderBtn = $('folderBtn')
const filelist = $('filelist')
const formatSelect = $('format')
const qualitySelect = $('quality')
const resizeKind = $('resizeKind')
const resizeValueField = $('resizeValueField')
const resizeValue = $('resizeValue')
const resizeValueLabel = $('resizeValueLabel')
const compressBtn = $('compressBtn')
const clearBtn = $('clearBtn')
const progress = $('progress')
const progressLabel = $('progressLabel')
const results = $('results')
const resultList = $('resultList')
const resultsSummary = $('resultsSummary')
const downloadAll = $('downloadAll')

let files = []

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

function addFiles(list) {
  const incoming = Array.from(list).filter((f) => f.type.startsWith('image/') || IMAGE_EXT.test(f.name))
  if (incoming.length === 0) return
  const seen = new Set(files.map((f) => `${f.name}:${f.size}:${f.lastModified}`))
  for (const f of incoming) {
    const key = `${f.name}:${f.size}:${f.lastModified}`
    if (!seen.has(key)) {
      files.push(f)
      seen.add(key)
    }
  }
  renderFiles()
}

function renderFiles() {
  filelist.hidden = files.length === 0
  compressBtn.disabled = files.length === 0
  clearBtn.hidden = files.length === 0 && results.hidden
  filelist.innerHTML = files
    .map(
      (f, i) => `
      <li>
        <span class="file-name">${escapeHtml(f.name)}</span>
        <span class="file-meta">${formatBytes(f.size)}</span>
        <button type="button" class="icon-btn" data-remove="${i}" aria-label="Remove">×</button>
      </li>`,
    )
    .join('')
}

filelist.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove]')
  if (!btn) return
  files.splice(Number(btn.dataset.remove), 1)
  renderFiles()
})

fileInput.addEventListener('change', () => {
  addFiles(fileInput.files)
  fileInput.value = ''
})

folderInput.addEventListener('change', () => {
  addFiles(folderInput.files)
  folderInput.value = ''
})

folderBtn.addEventListener('click', (e) => {
  e.preventDefault()
  e.stopPropagation()
  folderInput.click()
})

// Folder drops: walk dropped directory entries.
async function readEntry(entry, out) {
  if (entry.isFile) {
    const file = await new Promise((resolve, reject) => entry.file(resolve, reject))
    out.push(file)
    return
  }
  if (entry.isDirectory) {
    const reader = entry.createReader()
    const entries = await new Promise((resolve, reject) => {
      const all = []
      const next = () => reader.readEntries((batch) => (batch.length ? (all.push(...batch), next()) : resolve(all)), reject)
      next()
    })
    for (const child of entries) await readEntry(child, out)
  }
}

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault()
  dropzone.classList.add('dragover')
})

dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'))

dropzone.addEventListener('drop', async (e) => {
  e.preventDefault()
  dropzone.classList.remove('dragover')
  const items = Array.from(e.dataTransfer.items || [])
  const entries = items.map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null)).filter(Boolean)
  if (entries.length > 0) {
    const out = []
    for (const entry of entries) await readEntry(entry, out)
    addFiles(out)
  } else {
    addFiles(e.dataTransfer.files)
  }
})

resizeKind.addEventListener('change', () => {
  const kind = resizeKind.value
  resizeValueField.hidden = kind === 'none'
  resizeValueLabel.textContent = kind === 'percent' ? 'Percent (1-100)' : 'Pixels'
  resizeValue.placeholder = kind === 'percent' ? '50' : '1200'
  if (kind === 'none') resizeValue.value = ''
})

compressBtn.addEventListener('click', async () => {
  if (files.length === 0) return
  const kind = resizeKind.value
  const value = Number(resizeValue.value)
  if (kind !== 'none' && (!value || value <= 0)) {
    resizeValue.focus()
    resizeValue.style.borderColor = 'var(--danger)'
    return
  }
  resizeValue.style.borderColor = ''

  const form = new FormData()
  form.append('format', formatSelect.value)
  form.append('quality', qualitySelect.value)
  form.append('resizeKind', kind)
  if (kind !== 'none') form.append('resizeValue', String(value))
  for (const f of files) form.append('files', f, f.name)

  compressBtn.disabled = true
  compressBtn.textContent = 'Compressing…'
  progress.hidden = false
  results.hidden = true
  progressLabel.textContent = `Compressing ${files.length} image${files.length === 1 ? '' : 's'}…`

  try {
    const res = await fetch('/api/compress', { method: 'POST', body: form })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Compression failed')
    renderResults(data)
  } catch (err) {
    progressLabel.textContent = err.message || 'Something went wrong'
    progress.querySelector('.progress-bar').style.display = 'none'
    compressBtn.disabled = false
    compressBtn.textContent = 'Compress'
    return
  }

  progress.hidden = true
  progress.querySelector('.progress-bar').style.display = ''
  compressBtn.disabled = false
  compressBtn.textContent = 'Compress'
})

function renderResults(data) {
  let totalOriginal = 0
  let totalCompressed = 0
  const doneCount = data.results.filter((r) => !r.error).length

  const cards = data.results
    .map((r) => {
      if (r.error) {
        return `
          <article class="result-card">
            <div class="result-top"><span class="result-name">${escapeHtml(r.name)}</span></div>
            <div class="result-error">${escapeHtml(r.error)}</div>
          </article>`
      }
      const compressed = r.outputs.find((o) => o.label === 'compressed' && o.status === 'done')
      if (compressed) {
        totalOriginal += r.originalSize
        totalCompressed += compressed.size
      }
      const saved = compressed ? Math.round((1 - compressed.size / r.originalSize) * 100) : 0
      const variants = r.outputs
        .map((o) => {
          if (o.status === 'skipped') {
            return `
              <div class="variant skipped">
                <span class="variant-label">${escapeHtml(o.label)}</span>
                <span class="variant-size">Skipped</span>
                <span class="variant-sub">${escapeHtml(o.note || 'Image already small')}</span>
              </div>`
          }
          const href = `/api/download/${data.id}/${o.index}`
          return `
            <a class="variant done" href="${href}" download="${escapeHtml(o.path.split('/').pop())}" title="Download">
              <span class="variant-label">${escapeHtml(o.label)}</span>
              <span class="variant-size">${formatBytes(o.size)}</span>
              <span class="variant-sub">${o.width} × ${o.height} px</span>
            </a>`
        })
        .join('')
      return `
        <article class="result-card">
          <div class="result-top">
            <span class="result-name">${escapeHtml(r.name)}</span>
            <span class="result-stats">${formatBytes(r.originalSize)} → ${formatBytes(compressed ? compressed.size : 0)} · <strong>${saved}% smaller</strong></span>
          </div>
          <div class="variants">${variants}</div>
        </article>`
    })
    .join('')

  const savedBytes = Math.max(0, totalOriginal - totalCompressed)
  resultsSummary.textContent = `${doneCount} image${doneCount === 1 ? '' : 's'} compressed · ${formatBytes(savedBytes)} saved`
  resultList.innerHTML = cards
  downloadAll.href = data.zipUrl
  downloadAll.hidden = !data.results.some((r) => r.outputs.some((o) => o.status === 'done'))
  results.hidden = false
  clearBtn.hidden = false
  results.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

clearBtn.addEventListener('click', () => {
  files = []
  renderFiles()
  results.hidden = true
  resultList.innerHTML = ''
  clearBtn.hidden = true
  progress.hidden = true
  fileInput.value = ''
  folderInput.value = ''
})
