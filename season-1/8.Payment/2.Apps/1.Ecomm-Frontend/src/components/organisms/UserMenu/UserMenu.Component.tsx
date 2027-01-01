/**
 * Layer: organisms > UserMenu
 * Purpose: account block with avatar, email, links and sign out
 * Used by: AdminLayout sidebar footer, account drawer
 * TODO: open and close from a header trigger, role badge
 */

import { Avatar, Button, Divider, Text } from '@/components/atoms'
import { Menu } from '@/components/molecules'
import type { UserMenuProps } from './UserMenu.Types'
import styles from './UserMenu.Styles.module.css'

export function UserMenu({ name, email, label, items, signOutLabel, onSignOut }: UserMenuProps) {
  return (
    <section className={styles.root} aria-label={label}>
      <div className={styles.identity}>
        <Avatar name={name} size="sm" />
        <div className={styles.text}>
          <Text as="p" size="sm" weight="medium" truncate>
            {name}
          </Text>
          <Text as="p" size="xs" tone="muted" truncate>
            {email}
          </Text>
        </div>
      </div>

      <Divider />
      <Menu label={label} items={items} />
      <Divider />

      <Button variant="ghost" size="sm" onClick={onSignOut}>
        {signOutLabel}
      </Button>
    </section>
  )
}
