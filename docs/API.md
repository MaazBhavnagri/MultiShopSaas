# API Documentation — Multi-Shop SaaS

Base URL: `https://your-backend.onrender.com/api` (or `http://localhost:5000/api` locally)

All responses follow this envelope:
```json
{ "success": true, "data": { ... } }
{ "success": false, "message": "Error description", "errors": [...] }
```

---

## Authentication

Admin endpoints require a `Bearer` token in the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

---

## Public Endpoints (No Auth)

### GET `/shop/:slug`
Get shop info by its unique slug.

**Response:**
```json
{
  "id": "uuid",
  "name": "HaveMore Ice Cream",
  "slug": "havemore",
  "description": "...",
  "logo_url": null,
  "address": "42, MG Road...",
  "phone": "+91 987...",
  "is_active": true,
  "settings": { "currency": "INR", "allow_online_payment": true }
}
```

---

### GET `/menu/:shopId`
Get full menu with categories and items.

**Response:** Array of categories, each with nested `items`.

---

### GET `/menu/:shopId/:itemId`
Get a single menu item.

---

### POST `/order/create`
Place a new order. Rate limited to 10/15min per IP.

**Body:**
```json
{
  "shop_id": "uuid",
  "customer_name": "Rahul Sharma",
  "customer_phone": "9876543210",
  "payment_method": "counter | online",
  "total_amount": 248.00,
  "items": [
    {
      "menu_item_id": "uuid",
      "quantity": 1,
      "variant": "Large",
      "unit_price": 189.00
    }
  ]
}
```

**Response:**
```json
{
  "id": "uuid",
  "token_number": 7,
  "status": "pending",
  "payment_status": "unpaid"
}
```

**Notes:**
- `payment_method = "counter"` → order status set to `pending`, joins queue immediately
- `payment_method = "online"` → status set to `payment_pending`, must call `/payment/create` next

---

### GET `/order/:orderId/status`
Get order with items, status, and queue position.

---

### GET `/queue/:shopId`
Get current live queue (waiting + called entries).

---

### POST `/payment/create`
Create a Razorpay payment order.

**Body:**
```json
{
  "order_id": "uuid",
  "amount": 24800,
  "currency": "INR"
}
```
> `amount` is in **paise** (₹248.00 = 24800 paise)

**Response:** Razorpay order object + `key` field for checkout init.

---

### POST `/payment/verify`
Verify Razorpay payment signature after checkout.

**Body:**
```json
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "hmac_xxx",
  "order_id": "internal-uuid"
}
```

On success: order status → `pending`, payment_status → `paid`, order joins queue.

---

## Admin Endpoints (JWT Required)

### POST `/admin/login`
Rate limited: 5 req/15min.

**Body:** `{ "email": "...", "password": "..." }`

**Response:** `{ "admin": {...}, "token": "jwt_string" }`

---

### GET `/admin/me`
Returns current authenticated admin info.

---

### GET `/admin/menu`
Get full menu (all items including unavailable).

### GET `/admin/menu/categories`
Get all categories for shop.

### POST `/admin/menu/categories`
**Body:** `{ "name": "Sundaes", "display_order": 1 }`

### POST `/admin/menu`
Create a new menu item.

**Body:**
```json
{
  "category_id": "uuid",
  "name": "Chocolate Sundae",
  "description": "...",
  "price": 149.00,
  "image_url": null,
  "is_available": true,
  "variants": [
    { "name": "Regular", "price_modifier": 0 },
    { "name": "Large", "price_modifier": 40 }
  ]
}
```

### PUT `/admin/menu/:itemId`
Update any fields (partial update).

### DELETE `/admin/menu/:itemId`
Permanently delete item.

---

### GET `/admin/orders`
Query params: `status`, `date` (YYYY-MM-DD), `page`, `limit`

**Response:** `{ "orders": [...], "total": 42 }`

### PATCH `/admin/orders/:orderId`
**Body:** `{ "status": "accepted | preparing | ready | completed | cancelled" }`

---

### GET `/admin/queue`
Get live queue (waiting + called).

### POST `/admin/queue/advance`
Serve the next customer. Marks current "called" as completed, next "waiting" as "called".
Updates associated order status to "ready".

### POST `/admin/queue/:queueId/complete`
Manually mark a queue entry as completed.

---

### GET `/admin/analytics`
Query params: `date` (YYYY-MM-DD, defaults to today)

**Response:**
```json
{
  "today": {
    "total_orders": 24,
    "revenue": 4820.00,
    "pending": 3,
    "completed": 18,
    "cancelled": 3
  },
  "daily_revenue": [ { "date": "2026-03-26", "orders": 12, "revenue": 2400 }, ... ],
  "top_items": [ { "name": "Chocolate Sundae", "total_quantity": 18 }, ... ],
  "peak_hours": [ { "hour": 14, "count": 7 }, ... ]
}
```

---

## Error Codes

| Code | Meaning |
|---|---|
| 400 | Bad request (invalid JSON, failed payment verification) |
| 401 | Authentication required or token expired |
| 403 | Forbidden (wrong shop, deactivated account) |
| 404 | Resource not found |
| 413 | Payload too large |
| 422 | Validation error — `errors` array with `field` + `message` |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
