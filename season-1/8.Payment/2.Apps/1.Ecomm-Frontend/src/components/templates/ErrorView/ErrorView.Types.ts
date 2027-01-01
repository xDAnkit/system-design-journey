export interface ErrorViewProps {
  title: string
  body: string
  retryLabel: string
  homeLabel: string
  onRetry: () => void
  onHome: () => void
}
