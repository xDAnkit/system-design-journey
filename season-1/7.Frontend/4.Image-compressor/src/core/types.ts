export type OutputFormat = 'auto' | 'webp' | 'jpeg' | 'png' | 'avif'
export type ConcreteFormat = Exclude<OutputFormat, 'auto'>
export type QualityPreset = 'small' | 'balanced' | 'high'
export type ResizeKind = 'none' | 'maxWidth' | 'maxHeight' | 'percent'

export interface ResizeOption {
  kind: ResizeKind
  value?: number
}

export interface CompressOptions {
  format: OutputFormat
  quality: QualityPreset
  resize: ResizeOption
}

export const DEVICES = [
  { name: 'mobile', width: 480 },
  { name: 'tablet', width: 768 },
  { name: 'desktop', width: 1440 },
] as const

export type DeviceName = (typeof DEVICES)[number]['name']
export type VariantLabel = 'compressed' | DeviceName

export interface OutputResult {
  label: VariantLabel
  relativePath: string
  size: number
  width: number
  height: number
  status: 'done' | 'cached' | 'skipped'
  note?: string
}

export interface ImageResult {
  input: string
  originalSize: number
  outputs: OutputResult[]
  error?: string
}

export const FORMAT_EXT: Record<ConcreteFormat, string> = {
  webp: 'webp',
  jpeg: 'jpg',
  png: 'png',
  avif: 'avif',
}

// Quality per format and preset. jpeg and png are 1-100, avif range is lower (1-100 too).
export const QUALITY_MAP: Record<QualityPreset, Record<ConcreteFormat, number>> = {
  small: { webp: 72, jpeg: 70, png: 72, avif: 45 },
  balanced: { webp: 82, jpeg: 80, png: 85, avif: 55 },
  high: { webp: 90, jpeg: 88, png: 95, avif: 65 },
}

export const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff'])
