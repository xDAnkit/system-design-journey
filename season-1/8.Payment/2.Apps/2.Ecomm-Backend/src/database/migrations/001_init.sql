-- Jaldi payment system, full schema in one migration.

CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  last_login_ip INET,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_sessions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  jti UUID NOT NULL UNIQUE,
  refresh_token_hash TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at) WHERE revoked_at IS NULL;

CREATE TABLE apps (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ANDROID', 'IOS', 'WEB', 'POS')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  min_supported_version TEXT NOT NULL,
  latest_version TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE app_api_keys (
  id BIGSERIAL PRIMARY KEY,
  app_id BIGINT NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
  api_key_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_app_api_keys_app_id ON app_api_keys(app_id);

CREATE TABLE payment_gateways (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  icon_url TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INT NOT NULL DEFAULT 100,
  mode TEXT NOT NULL DEFAULT 'SANDBOX' CHECK (mode IN ('SANDBOX', 'LIVE')),
  api_base_url TEXT NOT NULL,
  legacy_url TEXT,
  callback_url TEXT NOT NULL,
  webhook_url TEXT NOT NULL,
  return_url TEXT NOT NULL,
  merchant_id TEXT NOT NULL,
  api_key_encrypted TEXT,
  secret_key_encrypted TEXT,
  webhook_secret_encrypted TEXT,
  allowed_ips JSONB NOT NULL DEFAULT '[]',
  config JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payment_gateways_active ON payment_gateways(is_active, priority);

CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  price NUMERIC(12, 2) NOT NULL,
  delivery_charge NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0
);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

CREATE TABLE payment_sessions (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id),
  app_id BIGINT NOT NULL REFERENCES apps(id),
  app_version TEXT NOT NULL,
  build_number INT NOT NULL,
  ip_address INET,
  hostname TEXT,
  region TEXT,
  city TEXT,
  country TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  user_agent TEXT,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'EXPIRED')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payment_sessions_user_id ON payment_sessions(user_id);
CREATE INDEX idx_payment_sessions_order_id ON payment_sessions(order_id);
CREATE INDEX idx_payment_sessions_expires_at ON payment_sessions(expires_at) WHERE status = 'ACTIVE';

CREATE TABLE payments (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id),
  user_id BIGINT NOT NULL REFERENCES users(id),
  gateway_id BIGINT NOT NULL REFERENCES payment_gateways(id),
  app_id BIGINT NOT NULL REFERENCES apps(id),
  app_version TEXT NOT NULL,
  build_number INT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'INITIATED'
    CHECK (status IN ('INITIATED', 'PENDING', 'SUCCESS', 'FAILED', 'EXPIRED', 'CANCELLED')),
  idempotency_key TEXT NOT NULL UNIQUE,
  gateway_order_id TEXT,
  gateway_payment_id TEXT,
  gateway_txn_id TEXT,
  checkout_url TEXT,
  return_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}',
  ip_address INET,
  hostname TEXT,
  region TEXT,
  city TEXT,
  device_type TEXT,
  failure_code TEXT,
  failure_reason TEXT,
  next_inquiry_at TIMESTAMPTZ,
  inquiry_attempts INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_gateway_id ON payments(gateway_id);
CREATE INDEX idx_payments_app_id ON payments(app_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created_at ON payments(created_at);
CREATE INDEX idx_payments_gateway_payment_id ON payments(gateway_payment_id);
CREATE INDEX idx_payments_gateway_order_id ON payments(gateway_order_id);
CREATE INDEX idx_payments_next_inquiry ON payments(next_inquiry_at) WHERE status IN ('INITIATED', 'PENDING');
CREATE UNIQUE INDEX uq_payments_one_success_per_order ON payments(order_id) WHERE status = 'SUCCESS';
CREATE UNIQUE INDEX uq_payments_one_active_per_order ON payments(order_id) WHERE status IN ('INITIATED', 'PENDING');

CREATE TABLE payment_attempts (
  id BIGSERIAL PRIMARY KEY,
  payment_id BIGINT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  gateway_id BIGINT NOT NULL REFERENCES payment_gateways(id),
  app_id BIGINT NOT NULL REFERENCES apps(id),
  app_version TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'INITIATED'
    CHECK (status IN ('INITIATED', 'PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'EXPIRED')),
  failure_code TEXT,
  failure_reason TEXT,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payment_attempts_payment_id ON payment_attempts(payment_id);
CREATE INDEX idx_payment_attempts_gateway_id ON payment_attempts(gateway_id);
CREATE INDEX idx_payment_attempts_status ON payment_attempts(status);

CREATE TABLE payment_status_history (
  id BIGSERIAL PRIMARY KEY,
  payment_id BIGINT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL,
  changed_by TEXT NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payment_status_history_payment_id ON payment_status_history(payment_id);
CREATE INDEX idx_payment_status_history_created_at ON payment_status_history(created_at);

CREATE TABLE webhook_events (
  id BIGSERIAL PRIMARY KEY,
  gateway_id BIGINT NOT NULL REFERENCES payment_gateways(id),
  payment_id BIGINT REFERENCES payments(id),
  event_type TEXT NOT NULL,
  gateway_payment_id TEXT NOT NULL,
  gateway_txn_id TEXT,
  payload JSONB NOT NULL DEFAULT '{}',
  signature_valid BOOLEAN NOT NULL DEFAULT false,
  source_ip INET,
  route TEXT NOT NULL DEFAULT 'NEW' CHECK (route IN ('NEW', 'LEGACY')),
  status TEXT NOT NULL CHECK (status IN ('PROCESSED', 'DUPLICATE', 'REJECTED', 'IGNORED', 'FAILED')),
  error_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (gateway_id, gateway_payment_id, event_type)
);
CREATE INDEX idx_webhook_events_payment_id ON webhook_events(payment_id);
CREATE INDEX idx_webhook_events_created_at ON webhook_events(created_at);
CREATE INDEX idx_webhook_events_status ON webhook_events(status);

CREATE TABLE refunds (
  id BIGSERIAL PRIMARY KEY,
  payment_id BIGINT NOT NULL REFERENCES payments(id),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL DEFAULT 'INITIATED'
    CHECK (status IN ('INITIATED', 'PENDING', 'SUCCESS', 'FAILED')),
  reason TEXT,
  gateway_refund_id TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refunds_payment_id ON refunds(payment_id);
CREATE INDEX idx_refunds_status ON refunds(status);

CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  payment_id BIGINT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('SMS', 'EMAIL', 'PUSH')),
  template TEXT NOT NULL,
  recipient TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
  retry_count INT NOT NULL DEFAULT 0,
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_payment_id ON notifications(payment_id);
CREATE INDEX idx_notifications_status ON notifications(status, retry_count);

CREATE TABLE user_activity_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  payment_id BIGINT REFERENCES payments(id),
  session_id BIGINT REFERENCES payment_sessions(id),
  app_id BIGINT REFERENCES apps(id),
  app_version TEXT,
  build_number INT,
  action TEXT NOT NULL
    CHECK (action IN ('LOGIN', 'PAYMENT_START', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'ORDER_VIEW', 'HISTORY_VIEW')),
  ip_address INET,
  hostname TEXT,
  region TEXT,
  city TEXT,
  country TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_user_activity_logs_user_id ON user_activity_logs(user_id);
CREATE INDEX idx_user_activity_logs_payment_id ON user_activity_logs(payment_id);
CREATE INDEX idx_user_activity_logs_action ON user_activity_logs(action);
CREATE INDEX idx_user_activity_logs_created_at ON user_activity_logs(created_at);

CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  source_ip INET,
  old_value JSONB,
  new_value JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

CREATE TABLE reconciliation_logs (
  id BIGSERIAL PRIMARY KEY,
  payment_id BIGINT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  gateway_status TEXT,
  bank_status TEXT,
  match_status TEXT NOT NULL CHECK (match_status IN ('MATCH', 'MISMATCH', 'PENDING_MANUAL')),
  checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  remarks TEXT
);
CREATE INDEX idx_reconciliation_logs_payment_id ON reconciliation_logs(payment_id);
CREATE INDEX idx_reconciliation_logs_status ON reconciliation_logs(match_status);
