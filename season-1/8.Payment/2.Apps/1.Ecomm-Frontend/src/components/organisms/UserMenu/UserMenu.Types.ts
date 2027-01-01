import type { MenuItem } from '@/components/molecules'

export interface UserMenuProps {
  name: string
  email: string
  label: string
  items: MenuItem[]
  signOutLabel: string
  onSignOut: () => void
}
