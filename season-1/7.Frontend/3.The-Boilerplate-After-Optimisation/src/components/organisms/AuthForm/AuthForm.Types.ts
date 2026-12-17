export type AuthMode = 'signin' | 'signup'

export interface AuthFormProps {
  mode: AuthMode
  title: string
  hint: string
  nameLabel: string
  emailLabel: string
  passwordLabel: string
  submitLabel: string
  switchLabel: string
  name: string
  email: string
  password: string
  error?: string
  loading?: boolean
  onChangeName: (value: string) => void
  onChangeEmail: (value: string) => void
  onChangePassword: (value: string) => void
  onSubmit: () => void
  onSwitch: () => void
}
