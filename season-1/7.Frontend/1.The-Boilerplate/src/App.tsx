import { useState } from 'react'
import type { ComponentType } from 'react'
import { Button, Text } from '@/components/atoms'
import { ErrorBoundary } from '@/components/templates'
import { Dashboard } from '@/components/pages/admin/Dashboard'
import { Cart } from '@/components/pages/customer/Cart'
import { ProductList } from '@/components/pages/customer/Catalog/ProductList'
import { Checkout } from '@/components/pages/customer/Checkout'
import { Home } from '@/components/pages/public/Home'
import { navLinks } from '@/mocks'
import styles from './App.Styles.module.css'

type PageProps = { onNavigate: (href: string) => void }

// TODO: replace this map with a router once routes are wired.
const PAGES: Record<string, ComponentType<PageProps>> = {
  '/home': Home,
  '/catalog': ProductList,
  '/cart': Cart,
  '/checkout': Checkout,
  '/admin': Dashboard,
}

function App() {
  const [path, setPath] = useState('/home')
  const Page = PAGES[path] ?? Home

  function navigate(href: string) {
    if (href in PAGES) setPath(href)
  }

  return (
    <div className={styles.app}>
      <nav className={styles.switcher} aria-label="Demo pages">
        <Text size="xs" tone="muted" className={styles.label}>
          Demo pages
        </Text>
        {navLinks.map((link) => (
          <Button
            key={link.href}
            size="sm"
            variant={path === link.href ? 'primary' : 'ghost'}
            onClick={() => navigate(link.href)}
          >
            {link.label}
          </Button>
        ))}
      </nav>

      <ErrorBoundary
        title="This page failed to render"
        body="Pick another page above, or reload the tab to start again."
        retryLabel="Try again"
      >
        <Page onNavigate={navigate} />
      </ErrorBoundary>
    </div>
  )
}

export default App
