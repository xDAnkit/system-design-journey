export interface CartLineData {
  id: string
  name: string
  brand: string
  image: string
  price: number
  quantity: number
  maxQuantity: number
}

export interface CartLineItemProps {
  line: CartLineData
  quantityLabel: string
  decreaseLabel: string
  increaseLabel: string
  removeLabel: string
  onQuantityChange: (id: string, quantity: number) => void
  onRemove: (id: string) => void
}
