export type PayUser = {
  id: number
  name: string
  email: string
  role: string
}

export type PaySession = {
  access_token: string
  refresh_token: string
  user: PayUser
}

export type ApiEnvelope<T> = {
  success: boolean
  requestId?: string
  data: T
  meta?: PayListMeta
}

export type PayListMeta = {
  page: number
  limit: number
  total: number
  pages: number
}

export type PayGateway = {
  id: number
  code: string
  name: string
  icon_url?: string | null
  priority: number
  mode: string
}

export type PayOrderItem = {
  id: number
  product_name: string
  quantity: number
  price: number | string
  delivery_charge: number | string
  tax_amount: number | string
}

export type PayLatestPayment = {
  id: number
  status: string
  amount: number
  payment_method: string
  failure_code?: string | null
  failure_reason?: string | null
  created_at: string
  gateway_code: string
  gateway_name: string
}

export type PayOrder = {
  id: number
  user_id: number
  total_amount: number
  currency: string
  status: string
  created_at: string
  updated_at?: string
  items: PayOrderItem[]
  latest_payment?: PayLatestPayment | null
}

export type PayOrderListItem = {
  id: number
  total_amount: number
  currency: string
  status: string
  created_at: string
  item_count: number
  first_item: string | null
  last_payment_status: string | null
  last_payment_id: number | null
  paid_via: string | null
}

export type PayHistoryRow = {
  id: number
  payment_id: number
  old_status: string | null
  new_status: string
  changed_by: string
  reason: string | null
  created_at: string
  payment_method: string
  gateway_code: string
}

export type PayOrderPayment = {
  id: number
  status: string
  amount: number
  payment_method: string
  created_at: string
  failure_code: string | null
  failure_reason: string | null
  gateway_code: string
  gateway_name: string
}

export type PayOrderHistory = {
  order_id: number
  status: string
  payments: PayOrderPayment[]
  history: PayHistoryRow[]
}

export type PayPaymentStatus = {
  payment_id: number
  order_id: number
  status: string
  amount: number
  currency: string
  payment_method: string
  gateway_code: string | null
  gateway_name: string | null
  checkout_url: string | null
  gateway_payment_id: string | null
  failure_code: string | null
  failure_reason: string | null
  created_at: string
  order_status: string | null
  verified?: boolean
}

export type PayCreatePaymentInput = {
  order_id: number
  gateway_code?: string
  payment_method: string
  return_url?: string
  metadata?: {
    source?: string
    campaign?: string
    latitude?: number
    longitude?: number
  }
}

export type PayReturnInput = {
  orderId: number
  gatewayOrderId: string
  gatewayPaymentId: string
  amount: string
  status: string
  checksum: string
}

export type PayOrderItemInput = {
  product_name: string
  quantity: number
  price: number
  delivery_charge?: number
  tax_amount?: number
}

/** Cart snapshot kept in localStorage between storefront checkout and pay login. */
export type PendingCheckout = {
  items: { product_name: string; quantity: number; price: number }[]
  delivery_charge: number
  tax_amount: number
}

export type AdminGateway = {
  id: number
  code: string
  name: string
  icon_url?: string | null
  is_active: boolean
  priority: number
  mode: string
  api_base_url: string
  legacy_url?: string | null
  callback_url: string
  webhook_url: string
  return_url: string
  merchant_id: string
  allowed_ips: string[]
  config: Record<string, unknown>
  has_api_key: boolean
  has_secret_key: boolean
  has_webhook_secret: boolean
  created_at?: string
  updated_at?: string
}

export type AdminGatewayInput = {
  code?: string
  name: string
  is_active?: boolean
  priority?: number
  mode?: string
  api_base_url: string
  legacy_url?: string | null
  callback_url: string
  webhook_url: string
  return_url: string
  merchant_id: string
  api_key?: string
  secret_key?: string
  webhook_secret?: string
  allowed_ips?: string[]
  config?: Record<string, unknown>
}

export type AdminApp = {
  id: number
  code: string
  name: string
  platform: string
  is_active: boolean
  min_supported_version: string
  latest_version: string
  created_at: string
  updated_at?: string
}

export type AdminPaymentRow = {
  id: number
  order_id: number
  amount: number
  currency: string
  status: string
  payment_method: string
  app_version: string
  build_number: number
  ip_address: string | null
  region: string | null
  city: string | null
  device_type: string | null
  gateway_payment_id: string | null
  gateway_order_id: string | null
  failure_code: string | null
  failure_reason: string | null
  created_at: string
  updated_at: string
  gateway_code: string
  gateway_name: string
  app_code: string
  app_name: string
  user_email: string
}

export type AdminPaymentDetailData = {
  payment: Record<string, any>
  attempts: Record<string, any>[]
  history: Record<string, any>[]
  webhooks: Record<string, any>[]
  activity: Record<string, any>[]
}

export type ActivityLogRow = {
  id: number
  user_id: number
  email: string
  payment_id: number | null
  app_code: string | null
  app_version: string | null
  build_number: number | null
  action: string
  ip_address: string | null
  region: string | null
  city: string | null
  device_type: string | null
  browser: string | null
  os: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export type AuditLogRow = {
  id: number
  actor: string
  action: string
  entity: string
  entity_id: string | null
  source_ip: string | null
  old_value: unknown
  new_value: unknown
  created_at: string
}
