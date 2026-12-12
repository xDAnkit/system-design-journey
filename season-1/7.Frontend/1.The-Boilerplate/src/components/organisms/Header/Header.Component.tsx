/**
 * Layer: organisms > Header
 * Purpose: top bar with brand, global search, cart and account
 * Used by: MainLayout, AdminLayout, SellerLayout
 * TODO: sticky compact mode on scroll, mobile drawer trigger
 */

import { Badge, Link, Text } from '@/components/atoms'
import { SearchBox } from '@/components/molecules'
import type { HeaderProps } from './Header.Types'
import styles from './Header.Styles.module.css'

export function Header({
  brand,
  cartCount,
  cartLabel,
  accountLabel,
  searchValue,
  searchLabel,
  searchPlaceholder,
  searchSubmitLabel,
  onSearch,
  onOpenCart,
  onOpenAccount,
  children,
}: HeaderProps) {
  return (
    <header className={styles.root}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <Text size="lg" weight="bold">
            {brand}
          </Text>
        </Link>

        <div className={styles.search}>
          <SearchBox
            value={searchValue}
            label={searchLabel}
            placeholder={searchPlaceholder}
            submitLabel={searchSubmitLabel}
            onChange={onSearch}
            onSubmit={onSearch}
          />
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={onOpenCart} aria-label={cartLabel}>
            <span aria-hidden="true">{cartLabel}</span>
            <Badge tone={cartCount > 0 ? 'brand' : 'neutral'}>{cartCount}</Badge>
          </button>
          <button type="button" className={styles.action} onClick={onOpenAccount}>
            {accountLabel}
          </button>
        </div>
      </div>

      {children ? <div className={styles.nav}>{children}</div> : null}
    </header>
  )
}
