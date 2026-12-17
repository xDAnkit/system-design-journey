export interface KpiItem {
  id: string
  label: string
  value: string
  delta: number
  hint: string
}

export interface KpiRowProps {
  label: string
  items: KpiItem[]
  upLabel: string
  downLabel: string
  flatLabel: string
}
