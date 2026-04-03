<div align="center">
  <h1>Multi-Shop SaaS — Queue & Pre-Order Platform 🍦</h1>
  <p>A production-ready, multi-tenant SaaS that eliminates physical queues at local shops through pre-ordering and live queue management.</p>

  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Zustand-4A4A55?style=for-the-badge&logo=react&logoColor=white" alt="Zustand" />
    <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  </p>
</div>

---

## 🏗 Architecture

| Layer | Stack | Hosting |
|---|---|---|
| **Frontend** | React + Vite + Tailwind CSS + Zustand | Vercel |
| **Backend** | Node.js + Express + Zod + JWT | Render |
| **Database** | Supabase PostgreSQL (8 tables, RLS) | Supabase |
| **Real-time** | Supabase Realtime WebSockets | Supabase |
| **Payments** | Razorpay (UPI / cards / wallets) | — |

## 🚀 Quick Start (Local)

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in .env with your Supabase keys
npm install
npm run dev
# → http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env.local
# Fill in .env.local
npm install
npm run dev
# → http://localhost:5173
```

### 3. Database
- Run `database/schema.sql` in Supabase SQL Editor
- Run `database/seed.sql` to add demo shop + menu

## 🔑 Demo Credentials (after seeding)

| Role | Details |
|---|---|
| **Customer URL** | `http://localhost:5173/havemore` |
| **Admin URL** | `http://localhost:5173/admin/login` |
| **Admin Email** | `admin@havemore.com` |
| **Admin Password** | `Admin@123` |

## 📁 Structure

```text
Multi-Shop_SaaS/
├── backend/          # Node.js + Express API
│   └── src/
│       ├── config/   # Supabase, JWT, Razorpay
│       ├── middleware/  # auth, rate-limit, validation
│       ├── routes/   # 6 route modules
│       ├── services/ # DB query layer
│       └── validators/  # Zod schemas
├── frontend/         # React + Vite app
│   └── src/
│       ├── pages/customer/  # 6 customer pages (mobile-first)
│       ├── pages/admin/     # 5 admin pages (desktop)
│       ├── layouts/  # CustomerLayout, AdminLayout
│       ├── store/    # Zustand (cart + auth)
│       └── services/ # API client, Supabase realtime
├── database/
│   ├── schema.sql    # Full schema + RLS + triggers
│   └── seed.sql      # HaveMore demo data
└── docs/
    ├── API.md        # Full API documentation
    └── DEPLOYMENT.md # Step-by-step deploy guide
```

## 📖 Documentation

- **[API Reference](docs/API.md)** — All 18 endpoints
- **[Deployment Guide](docs/DEPLOYMENT.md)** — Supabase → Render → Vercel

## 🔒 Security Features

- JWT authentication for all admin routes
- Bcrypt password hashing (cost 12)
- Supabase Row Level Security on all tables
- Zod validation on all request bodies
- Rate limiting (tiered: general / order / auth)
- CORS whitelist
- Helmet security headers
- Razorpay HMAC-SHA256 payment verification

---

<div align="center">
  <i>Built by <a href="https://github.com/MaazBhavnagri">Maaz Bhavnagri</a> and proudly open source under the MIT license.</i>
</div>
