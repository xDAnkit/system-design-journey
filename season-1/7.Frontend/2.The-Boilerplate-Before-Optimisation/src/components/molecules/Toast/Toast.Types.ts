export type ToastTone = 'info' | 'success' | 'danger'

export interface ToastProps {
  message: string
  tone?: ToastTone
  dismissLabel: string
  onDismiss?: () => void
  className?: string
}
