-- ============================================================
-- Seed Data: HaveMore Ice Cream Shop
-- Run AFTER schema.sql — creates demo shop, admin, and menu.
-- ============================================================

-- ─── Insert Demo Shop ─────────────────────────────────────────────────────────
INSERT INTO shops (id, name, slug, description, logo_url, address, phone, is_active, settings)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'HaveMore Ice Cream',
  'havemore',
  'The best artisanal ice cream in town. Fresh ingredients, bold flavors, zero wait time!',
  NULL, -- Replace with Supabase Storage URL after uploading logo
  '42, MG Road, Bangalore, Karnataka 560001',
  '+91 98765 43210',
  TRUE,
  '{
    "currency": "INR",
    "timezone": "Asia/Kolkata",
    "max_queue_size": 50,
    "allow_online_payment": true,
    "allow_counter_payment": true
  }'::jsonb
);

-- ─── Insert Demo Admin ────────────────────────────────────────────────────────
-- Password: Admin@123  (bcrypt cost=10, verified)
-- CHANGE this password after first login!
INSERT INTO admins (id, shop_id, email, password_hash, role, is_active)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'admin@havemore.com',
  '$2a$10$CjOtOACyjuqoHjWRNTtTl.Dq8xnH9gXAjShULjs/EWZanb7F0AHRu', -- Admin@123
  'owner',
  TRUE
)
ON CONFLICT (id) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  is_active     = TRUE;


-- ─── Insert Menu Categories ───────────────────────────────────────────────────
INSERT INTO menu_categories (id, shop_id, name, display_order) VALUES
  ('aaaa0001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Sundaes', 1),
  ('aaaa0001-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Scoops', 2),
  ('aaaa0001-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Shakes & Floats', 3),
  ('aaaa0001-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Waffles & Cones', 4),
  ('aaaa0001-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'Seasonal Specials', 5);

-- ─── Insert Menu Items ────────────────────────────────────────────────────────

-- SUNDAES
INSERT INTO menu_items (shop_id, category_id, name, description, price, image_url, variants, is_available, display_order) VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000001',
  'Classic Chocolate Sundae',
  'Rich Belgian chocolate ice cream topped with hot fudge, whipped cream and a cherry.',
  149.00,
  NULL,
  '[{"name":"Regular","price_modifier":0},{"name":"Large","price_modifier":40}]'::jsonb,
  TRUE, 1
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000001',
  'Strawberry Dream Sundae',
  'Fresh strawberry ice cream with strawberry compote, crushed digestive biscuits and cream.',
  159.00,
  NULL,
  '[{"name":"Regular","price_modifier":0},{"name":"Large","price_modifier":40}]'::jsonb,
  TRUE, 2
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000001',
  'Mango Tango Sundae',
  'Alphonso mango ice cream with mango coulis, dried fruit and pistachios.',
  169.00,
  NULL,
  '[{"name":"Regular","price_modifier":0},{"name":"Large","price_modifier":40}]'::jsonb,
  TRUE, 3
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000001',
  'Brownie Overload Sundae',
  'Three scoops of vanilla ice cream layered with warm brownie chunks and caramel drizzle.',
  199.00,
  NULL,
  '[{"name":"Regular","price_modifier":0}]'::jsonb,
  TRUE, 4
);

-- SCOOPS
INSERT INTO menu_items (shop_id, category_id, name, description, price, image_url, variants, is_available, display_order) VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000002',
  'Single Scoop',
  'Choose from our 20+ daily flavours. Ask our staff for today''s selection!',
  59.00,
  NULL,
  '[{"name":"Cup","price_modifier":0},{"name":"Cone","price_modifier":10},{"name":"Waffle Cone","price_modifier":25}]'::jsonb,
  TRUE, 1
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000002',
  'Double Scoop',
  'Two generous scoops — mix and match flavours.',
  99.00,
  NULL,
  '[{"name":"Cup","price_modifier":0},{"name":"Cone","price_modifier":10},{"name":"Waffle Cone","price_modifier":25}]'::jsonb,
  TRUE, 2
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000002',
  'Triple Scoop',
  'Three scoops of pure joy. Share (or don''t).',
  129.00,
  NULL,
  '[{"name":"Cup","price_modifier":0},{"name":"Large Cup","price_modifier":15},{"name":"Waffle Cone","price_modifier":25}]'::jsonb,
  TRUE, 3
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000002',
  'Kids Scoop',
  'A small but satisfying scoop perfect for little ones.',
  39.00,
  NULL,
  '[{"name":"Cup","price_modifier":0},{"name":"Cone","price_modifier":5}]'::jsonb,
  TRUE, 4
);

-- SHAKES & FLOATS
INSERT INTO menu_items (shop_id, category_id, name, description, price, image_url, variants, is_available, display_order) VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000003',
  'Thick Chocolate Shake',
  'Blended with our house-made chocolate ice cream and whole milk. Ultra thick!',
  139.00,
  NULL,
  '[{"name":"Regular (350ml)","price_modifier":0},{"name":"Large (500ml)","price_modifier":40}]'::jsonb,
  TRUE, 1
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000003',
  'Vanilla Bean Shake',
  'Classic vanilla shake made with Madagascar vanilla bean ice cream.',
  129.00,
  NULL,
  '[{"name":"Regular (350ml)","price_modifier":0},{"name":"Large (500ml)","price_modifier":40}]'::jsonb,
  TRUE, 2
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000003',
  'Mango Lassi Float',
  'Cool mango lassi with a floating scoop of kulfi ice cream.',
  149.00,
  NULL,
  '[]'::jsonb,
  TRUE, 3
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000003',
  'Cola Float',
  'Chilled Coca-Cola with two scoops of vanilla ice cream.',
  99.00,
  NULL,
  '[{"name":"Regular","price_modifier":0},{"name":"Large","price_modifier":20}]'::jsonb,
  TRUE, 4
);

-- WAFFLES & CONES
INSERT INTO menu_items (shop_id, category_id, name, description, price, image_url, variants, is_available, display_order) VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000004',
  'Belgian Waffle with Ice Cream',
  'Freshly made Belgian waffle topped with 2 scoops of your choice and maple syrup.',
  179.00,
  NULL,
  '[{"name":"2 Scoops","price_modifier":0},{"name":"3 Scoops","price_modifier":40}]'::jsonb,
  TRUE, 1
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000004',
  'Bubble Waffle Bowl',
  'Crispy Hong Kong-style bubble waffle bowl filled with 3 scoops and toppings.',
  219.00,
  NULL,
  '[{"name":"Classic","price_modifier":0},{"name":"Deluxe (+fruit toppings)","price_modifier":40}]'::jsonb,
  TRUE, 2
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000004',
  'Rolled Ice Cream in Cone',
  'Freshly rolled ice cream made to order — choose your base and toppings.',
  129.00,
  NULL,
  '[{"name":"Single Roll","price_modifier":0},{"name":"Double Roll","price_modifier":40}]'::jsonb,
  TRUE, 3
);

-- SEASONAL SPECIALS
INSERT INTO menu_items (shop_id, category_id, name, description, price, image_url, variants, is_available, display_order) VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000005',
  'Summer Mango Burst',
  'Limited edition: Raw mango sorbet with chilli-salt rim and Tajin dust. Only in April!',
  129.00,
  NULL,
  '[]'::jsonb,
  TRUE, 1
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000005',
  'Rose Gulkand Kulfi',
  'Traditional kulfi with rose water, gulkand and pistachio crumble on a stick.',
  89.00,
  NULL,
  '[]'::jsonb,
  TRUE, 2
),
(
  '11111111-1111-1111-1111-111111111111',
  'aaaa0001-0000-0000-0000-000000000005',
  'Holi Special Rainbow Plate',
  'Five mini scoops in five vibrant flavours — a full colour spectrum on a plate.',
  199.00,
  NULL,
  '[]'::jsonb,
  FALSE, 3 -- Out of season
);

-- ─── Insert Sample Orders (for testing analytics) ─────────────────────────────
-- Creates 3 completed orders so the admin dashboard has data from day 1

DO $$
DECLARE
  order1_id UUID := uuid_generate_v4();
  order2_id UUID := uuid_generate_v4();
  order3_id UUID := uuid_generate_v4();
  item1_id UUID;
  item2_id UUID;
BEGIN
  -- Get two item IDs
  SELECT id INTO item1_id FROM menu_items
    WHERE shop_id = '11111111-1111-1111-1111-111111111111'
    ORDER BY display_order LIMIT 1;

  SELECT id INTO item2_id FROM menu_items
    WHERE shop_id = '11111111-1111-1111-1111-111111111111'
    ORDER BY display_order OFFSET 2 LIMIT 1;

  -- Order 1
  INSERT INTO orders (id, shop_id, token_number, customer_name, customer_phone, status, payment_method, payment_status, total_amount, order_date, created_at)
  VALUES (order1_id, '11111111-1111-1111-1111-111111111111', 1, 'Rahul Sharma', '9876543210', 'completed', 'counter', 'unpaid', 248.00, CURRENT_DATE, NOW() - INTERVAL '2 hours');

  INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price)
  VALUES (order1_id, item1_id, 1, 149.00), (order1_id, item2_id, 1, 99.00);

  INSERT INTO queue (shop_id, order_id, position, status, called_at, completed_at)
  VALUES ('11111111-1111-1111-1111-111111111111', order1_id, 1, 'completed', NOW() - INTERVAL '1 hour 45 min', NOW() - INTERVAL '1 hour 30 min');

  -- Order 2
  INSERT INTO orders (id, shop_id, token_number, customer_name, customer_phone, status, payment_method, payment_status, total_amount, order_date, created_at)
  VALUES (order2_id, '11111111-1111-1111-1111-111111111111', 2, 'Priya Patel', '9123456780', 'completed', 'online', 'paid', 169.00, CURRENT_DATE, NOW() - INTERVAL '1 hour');

  INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price)
  VALUES (order2_id, item1_id, 1, 169.00);

  INSERT INTO queue (shop_id, order_id, position, status, called_at, completed_at)
  VALUES ('11111111-1111-1111-1111-111111111111', order2_id, 2, 'completed', NOW() - INTERVAL '50 min', NOW() - INTERVAL '35 min');

  -- Order 3 (pending in queue)
  INSERT INTO orders (id, shop_id, token_number, customer_name, customer_phone, status, payment_method, payment_status, total_amount, order_date, created_at)
  VALUES (order3_id, '11111111-1111-1111-1111-111111111111', 3, 'Arjun Menon', '8765432109', 'pending', 'counter', 'unpaid', 199.00, CURRENT_DATE, NOW() - INTERVAL '10 min');

  INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price)
  VALUES (order3_id, item2_id, 2, 99.50);

  INSERT INTO queue (shop_id, order_id, position, status)
  VALUES ('11111111-1111-1111-1111-111111111111', order3_id, 3, 'waiting');
END $$;
