/**
 * Layer: templates > ErrorBoundary
 * Purpose: catches render errors and shows a retry panel
 * Used by: main.tsx, MainLayout, AdminLayout
 * TODO: report the error to the logger service from the caller
 */

import { Component } from 'react'
import type { ErrorInfo } from 'react'
import { Button, Heading, Text } from '@/components/atoms'
import type { ErrorBoundaryProps } from './ErrorBoundary.Types'
import styles from './ErrorBoundary.Styles.module.css'

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // TODO: forward to services/logger once the app wires it.
    void error
    void info
  }

  reset = () => {
    this.setState({ hasError: false })
  }

  render() {
    const { title, body, retryLabel, children } = this.props

    if (this.state.hasError) {
      return (
        <section className={styles.root} role="alert">
          <Heading level={1} size="lg">
            {title}
          </Heading>
          <Text size="md" tone="muted">
            {body}
          </Text>
          <Button onClick={this.reset}>{retryLabel}</Button>
        </section>
      )
    }

    return children
  }
}
