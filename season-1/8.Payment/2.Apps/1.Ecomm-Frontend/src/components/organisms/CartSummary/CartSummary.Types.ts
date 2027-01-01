export interface CartSummaryProps {
  itemsTotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  labels: {
    title: string
    items: string
    discount: string
    shipping: string
    tax: string
    total: string
    checkout: string
    freeShipping: string
  }
  onCheckout: () => void
}
