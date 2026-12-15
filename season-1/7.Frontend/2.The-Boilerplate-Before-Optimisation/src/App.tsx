import { BrowserRouter, useLocation, useNavigate } from 'react-router'
import { Button, Text } from '@/components/atoms'
import { ErrorBoundary } from '@/components/templates'
import { AppRouter } from '@/routes'
import { navLinks } from '@/mocks'
import styles from './App.Styles.module.css'

function AppShell() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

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
            variant={pathname === link.href ? 'primary' : 'ghost'}
            onClick={() => navigate(link.href)}
          >
            {link.label}
          </Button>
        ))}
      </nav>

      <ErrorBoundary
        key={pathname}
        title="This page failed to render"
        body="Pick another page above, or reload the tab to start again."
        retryLabel="Try again"
      >
        <AppRouter />
      </ErrorBoundary>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
