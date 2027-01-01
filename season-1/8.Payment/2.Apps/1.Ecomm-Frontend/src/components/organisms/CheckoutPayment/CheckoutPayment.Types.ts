export interface PaymentMethod {
  id: string
  label: string
  hint: string
}

export interface CheckoutPaymentProps {
  methods: PaymentMethod[]
  selectedId: string
  legend: string
  note: string
  onSelect: (id: string) => void
}
