export interface ColorSwatchOption {
  value: string
  label: string
  hex: string
}

export interface ColorSwatchProps {
  colors: ColorSwatchOption[]
  selected: string
  label: string
  onChange: (value: string) => void
  className?: string
}
