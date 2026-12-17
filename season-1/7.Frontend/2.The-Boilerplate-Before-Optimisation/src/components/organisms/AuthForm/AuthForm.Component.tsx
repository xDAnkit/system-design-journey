/**
 * Layer: organisms > AuthForm
 * Purpose: shared sign in and sign up form with an error slot
 * Used by: Signin page, Signup page
 * TODO: password rules hint, remember me switch, social buttons
 */

import { Button, Heading, Text } from '@/components/atoms'
import { Alert, FormField, Input } from '@/components/molecules'
import type { AuthFormProps } from './AuthForm.Types'
import styles from './AuthForm.Styles.module.css'

export function AuthForm({
  mode,
  title,
  hint,
  nameLabel,
  emailLabel,
  passwordLabel,
  submitLabel,
  switchLabel,
  name,
  email,
  password,
  error,
  loading = false,
  onChangeName,
  onChangeEmail,
  onChangePassword,
  onSubmit,
  onSwitch,
}: AuthFormProps) {
  const signup = mode === 'signup'

  return (
    <form
      className={styles.root}
      aria-label={title}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <Heading level={1} size="lg">
        {title}
      </Heading>
      <Text size="sm" tone="muted">
        {hint}
      </Text>

      {error ? (
        <Alert tone="danger" title={error} />
      ) : null}

      {signup ? (
        <FormField id="auth-name" label={nameLabel} required>
          <Input
            id="auth-name"
            type="text"
            value={name}
            autoComplete="name"
            required
            onChange={onChangeName}
          />
        </FormField>
      ) : null}

      <FormField id="auth-email" label={emailLabel} required>
        <Input
          id="auth-email"
          type="email"
          value={email}
          autoComplete="email"
          required
          onChange={onChangeEmail}
        />
      </FormField>

      <FormField id="auth-password" label={passwordLabel} required>
        <Input
          id="auth-password"
          type="password"
          value={password}
          autoComplete={signup ? 'new-password' : 'current-password'}
          required
          onChange={onChangePassword}
        />
      </FormField>

      <Button type="submit" fullWidth loading={loading}>
        {submitLabel}
      </Button>

      <Button type="button" variant="ghost" size="sm" onClick={onSwitch}>
        {switchLabel}
      </Button>
    </form>
  )
}
