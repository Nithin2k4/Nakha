CREATE TABLE IF NOT EXISTS nakha_orders (
  order_number TEXT PRIMARY KEY,
  razorpay_order_id TEXT NOT NULL UNIQUE,
  payment_id TEXT UNIQUE,
  status TEXT NOT NULL CHECK (
    status IN (
      'awaiting_payment',
      'test_paid',
      'paid',
      'fulfilling',
      'fulfillment_pending',
      'submitted_to_shiprocket'
    )
  ),
  product_id INTEGER NOT NULL CHECK (product_id BETWEEN 1 AND 12),
  product_name TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT NOT NULL DEFAULT '',
  area TEXT NOT NULL DEFAULT '',
  landmark TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode CHAR(6) NOT NULL,
  delivery_instructions TEXT NOT NULL DEFAULT '',
  subtotal_paise INTEGER NOT NULL CHECK (subtotal_paise = 99900),
  shipping_paise INTEGER NOT NULL CHECK (shipping_paise > 0),
  courier_company_id INTEGER NOT NULL,
  courier_name TEXT NOT NULL,
  estimated_delivery TEXT NOT NULL,
  shiprocket_order_id TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE nakha_orders ADD COLUMN IF NOT EXISTS area TEXT NOT NULL DEFAULT '';
ALTER TABLE nakha_orders ADD COLUMN IF NOT EXISTS landmark TEXT NOT NULL DEFAULT '';
ALTER TABLE nakha_orders ADD COLUMN IF NOT EXISTS delivery_instructions TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS nakha_orders_status_updated_at_idx
  ON nakha_orders (status, updated_at);

CREATE TABLE IF NOT EXISTS nakha_rate_limits (
  client_hash TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('shipping-rates', 'create-payment-order')),
  window_started_at TIMESTAMPTZ NOT NULL,
  request_count INTEGER NOT NULL CHECK (request_count > 0),
  PRIMARY KEY (client_hash, scope)
);
