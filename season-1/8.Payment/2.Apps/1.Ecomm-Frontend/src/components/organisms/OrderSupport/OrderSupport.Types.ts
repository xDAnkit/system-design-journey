import type { SelectOption } from '@/components/molecules'

export interface OrderSupportProps {
  title: string
  hint: string
  topics: SelectOption[]
  topicValue: string
  topicLabel: string
  messageLabel: string
  messageValue: string
  messagePlaceholder: string
  submitLabel: string
  onChangeTopic: (value: string) => void
  onChangeMessage: (value: string) => void
  onSubmit: () => void
}
