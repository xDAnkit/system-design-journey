export interface Order {
  id: string
}

export interface OrderPage {
  items: Order[]
  totalCount: number
}
