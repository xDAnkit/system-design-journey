export interface QuantityStepperProps {
  value: number
  min?: number
  max?: number
  label: string
  decreaseLabel: string
  increaseLabel: string
  onChange: (value: number) => void
  className?: string
}
