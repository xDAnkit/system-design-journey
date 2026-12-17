export interface FilePickerProps {
  label: string
  accept?: string
  multiple?: boolean
  fileName?: string
  disabled?: boolean
  onChange: (files: FileList) => void
  className?: string
}
