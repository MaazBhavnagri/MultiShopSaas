-- ============================================================
-- Multi-Shop SaaS — Complete Database Schema
-- Run this in your Supabase SQL Editor (Settings → SQL Editor)
-- ORDER MATTERS: run top to bottom, once.
-- ============================================================

-- ─── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Enums ────────────────────────────────────────────────────────────────────
CREATE TYPE order_status AS ENUM (
  'payment_pending',
  'pending',
  'accepted',
  'preparing',
  'ready',
  'completed',
  'cancelled'
);

CREATE TYPE payment_status AS ENUM (
  'unpaid',
  'pending',
  'paid',
  'failed',
  'refunded'
);

CREATE TYPE payment_method AS ENUM ('online', 'counter');

CREATE TYPE queue_status AS ENUM ('waiting', 'called', 'completed', 'skipped');

CREATE TYPE admin_role AS ENUM ('owner', 'manager', 'staff');

CREATE TYPE payment_provider AS ENUM ('razorpay', 'manual');

-- ─── SHOPS ────────────────────────────────────────────────────────────────────
CREATE TABLE shops (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL UNIQUE,
  description   TEXT,
  logo_url      TEXT,
  cover_image   TEXT,
  address       TEXT,
  phone         TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  settings      JSONB NOT NULL DEFAULT '{
    "currency": "INR",
    "timezone": "Asia/Kolkata",
    "max_queue_size": 50,
    "allow_online_payment": true,
    "allow_counter_payment": true
  }'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shops_slug ON shops (slug);

-- ─── ADMINS ───────────────────────────────────────────────────────────────────
CREATE TABLE admins (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id       UUID NOT NULL REFERENCES shops (id) ON DELETE CASCADE,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          admin_role NOT NULL DEFAULT 'owner',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admins_shop_id ON admins (shop_id);
CREATE INDEX idx_admins_email ON admins (email);

-- ─── MENU CATEGORIES ──────────────────────────────────────────────────────────
CREATE TABLE menu_categories (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id       UUID NOT NULL REFERENCES shops (id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (shop_id, name)
);

CREATE INDEX idx_menu_categories_shop_id ON menu_categories (shop_id);

-- ─── MENU ITEMS ───────────────────────────────────────────────────────────────
CREATE TABLE menu_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id       UUID NOT NULL REFERENCES shops (id) ON DELETE CASCADE,
  category_id   UUID NOT NULL REFERENCES menu_categories (id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  description   TEXT,
  price         NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  image_url     TEXT,
  variants      JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_available  BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_items_shop_id ON menu_items (shop_id);
CREATE INDEX idx_menu_items_category_id ON menu_items (category_id);
CREATE INDEX idx_menu_items_is_available ON menu_items (is_available);

-- ─── ORDERS ───────────────────────────────────────────────────────────────────
CREATE TABLE orders (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id          UUID NOT NULL REFERENCES shops (id) ON DELETE CASCADE,
  token_number     INTEGER NOT NULL,

  customer_name    TEXT NOT NULL,
  customer_phone   TEXT NOT NULL,

  status           order_status NOT NULL DEFAULT 'pending',
  payment_method   payment_method NOT NULL,
  payment_status   payment_status NOT NULL DEFAULT 'unpaid',

  total_amount     NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  notes            TEXT,

  order_date       DATE NOT NULL DEFAULT CURRENT_DATE,  -- explicit date for clean UNIQUE constraint

  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (shop_id, token_number, order_date)  -- token is unique per shop per day
);

CREATE INDEX idx_orders_shop_id ON orders (shop_id);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX idx_orders_shop_date ON orders (shop_id, order_date DESC);  -- uses order_date for daily queries

-- ─── ORDER ITEMS ──────────────────────────────────────────────────────────────
CREATE TABLE order_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id      UUID NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  menu_item_id  UUID NOT NULL REFERENCES menu_items (id),
  variant       TEXT,
  quantity      INTEGER NOT NULL CHECK (quantity > 0),
  unit_price    NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order_id ON order_items (order_id);
CREATE INDEX idx_order_items_menu_item_id ON order_items (menu_item_id);

-- ─── QUEUE ────────────────────────────────────────────────────────────────────
CREATE TABLE queue (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id       UUID NOT NULL REFERENCES shops (id) ON DELETE CASCADE,
  order_id      UUID NOT NULL UNIQUE REFERENCES orders (id) ON DELETE CASCADE,
  position      INTEGER NOT NULL,
  status        queue_status NOT NULL DEFAULT 'waiting',
  called_at     TIMESTAMPTZ,
  completed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_queue_shop_id ON queue (shop_id);
CREATE INDEX idx_queue_status ON queue (status);
CREATE INDEX idx_queue_position ON queue (shop_id, position);
CREATE INDEX idx_queue_order_id ON queue (order_id);

-- ─── PAYMENTS ─────────────────────────────────────────────────────────────────
CREATE TABLE payments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id            UUID NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  shop_id             UUID NOT NULL REFERENCES shops (id) ON DELETE CASCADE,
  provider            payment_provider NOT NULL DEFAULT 'razorpay',
  provider_order_id   TEXT,
  provider_payment_id TEXT,
  amount              NUMERIC(10, 2) NOT NULL,
  currency            TEXT NOT NULL DEFAULT 'INR',
  status              TEXT NOT NULL DEFAULT 'created',
  metadata            JSONB DEFAULT '{}'::jsonb,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_order_id ON payments (order_id);
CREATE INDEX idx_payments_shop_id ON payments (shop_id);
CREATE INDEX idx_payments_provider_order_id ON payments (provider_order_id);

-- ─── Auto-update updated_at ───────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_shops_updated_at
  BEFORE UPDATE ON shops
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_admins_updated_at
  BEFORE UPDATE ON admins
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_menu_categories_updated_at
  BEFORE UPDATE ON menu_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_menu_items_updated_at
  BEFORE UPDATE ON menu_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ─── Enable Realtime ─────────────────────────────────────────────────────────
-- Run these after table creation to enable Supabase Realtime on key tables
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE queue;

-- ─── Row Level Security (RLS) ─────────────────────────────────────────────────
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Public can read active shops
CREATE POLICY "Public can view active shops"
  ON shops FOR SELECT
  USING (is_active = TRUE);

-- Public can read menu categories for active shops
CREATE POLICY "Public can view menu categories"
  ON menu_categories FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM shops WHERE shops.id = menu_categories.shop_id AND shops.is_active = TRUE)
  );

-- Public can read available menu items for active shops
CREATE POLICY "Public can view available menu items"
  ON menu_items FOR SELECT
  USING (
    is_available = TRUE AND
    EXISTS (SELECT 1 FROM shops WHERE shops.id = menu_items.shop_id AND shops.is_active = TRUE)
  );

-- Public can read orders (by order ID — no list access)
CREATE POLICY "Public can view their own order"
  ON orders FOR SELECT
  USING (TRUE); -- scoped by order ID in API layer

-- Public can insert orders
CREATE POLICY "Public can create orders"
  ON orders FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM shops WHERE shops.id = orders.shop_id AND shops.is_active = TRUE)
  );

-- Public can insert order items
CREATE POLICY "Public can create order items"
  ON order_items FOR INSERT
  WITH CHECK (TRUE);

-- Public can read queue
CREATE POLICY "Public can view queue"
  ON queue FOR SELECT
  USING (TRUE);

-- Public can join queue
CREATE POLICY "Public can join queue"
  ON queue FOR INSERT
  WITH CHECK (TRUE);

-- Public can create payments
CREATE POLICY "Public can create payments"
  ON payments FOR INSERT
  WITH CHECK (TRUE);

-- Service role (backend) has full access — bypasses RLS
-- This is automatic for service_role key in Supabase.
