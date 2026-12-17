export interface NotificationItem {
  id: string
  text: string
  time: string
}

export interface NotificationBellProps {
  label: string
  count: number
  open: boolean
  items: NotificationItem[]
  emptyLabel: string
  onToggle: () => void
}
