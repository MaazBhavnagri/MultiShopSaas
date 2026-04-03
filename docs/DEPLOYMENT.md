# 🚀 Deployment Guide — Multi-Shop SaaS

This guide walks you through deploying the entire app from scratch in order:
**Supabase → Backend (Render) → Frontend (Vercel)**

---

## Step 1: Supabase Setup (Database + Auth)

### 1.1 Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up/log in
2. Click **"New Project"**
3. Fill in:
   - **Name**: `multi-shop-saas` (or any name)
   - **Database Password**: Choose a strong password and save it
   - **Region**: Choose closest to your users (e.g., `South Asia (Mumbai)` for India)
4. Click **Create Project** and wait ~2 minutes for it to provision

### 1.2 Get Your Keys

Go to **Settings → API**. Copy these 3 values:

| Key | Where Used |
|---|---|
| `Project URL` | Backend + Frontend `.env` |
| `anon / public` key | Frontend `.env` only |
| `service_role` key | Backend `.env` only (keep SECRET) |

### 1.3 Run the Schema SQL

1. Go to **SQL Editor** in your Supabase dashboard
2. Click **"+ New query"**
3. Paste the entire contents of `database/schema.sql`
4. Click **Run** — should complete with no errors

### 1.4 Run the Seed SQL (Demo Data)

1. Click **"+ New query"** again
2. Paste the entire contents of `database/seed.sql`
3. Click **Run** — creates HaveMore shop, admin, and menu

### 1.5 Enable Supabase Realtime (Verify)

The schema SQL already runs `ALTER PUBLICATION supabase_realtime ADD TABLE orders/queue`.

Verify in: **Database → Replication → supabase_realtime** — ensure `orders` and `queue` tables are listed.

### 1.6 Set Up Supabase Storage (for menu images)

1. Go to **Storage** in the sidebar
2. Click **"Create a new bucket"**
3. Bucket name: `menu-images`
4. Set to **Public bucket** ✅
5. Click Create

To add an image via admin later:
- Upload to Supabase Storage → copy the public URL
- Paste it into the `image_url` field when creating/editing a menu item

---

## Step 2: Backend Deployment (Render)

### 2.1 Prepare Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
JWT_SECRET=generate-with-openssl-rand-base64-64
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-secret
ALLOWED_ORIGINS=https://your-vercel-app.vercel.app
NODE_ENV=production
```

**Generate JWT secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('base64'))"
```

### 2.2 Deploy to Render

1. Push your code to GitHub (or GitLab)
2. Go to [https://render.com](https://render.com) → New → **Web Service**
3. Connect your repository
4. Configure:
   - **Name**: `multi-shop-saas-api`
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Environment**: Node
5. Add all environment variables from your `.env`
6. Click **Create Web Service**

Your backend URL will be: `https://multi-shop-saas-api.onrender.com`

---

## Step 3: Frontend Deployment (Vercel)

### 3.1 Prepare Environment Variables

Create `frontend/.env.local`:

```env
VITE_API_URL=https://multi-shop-saas-api.onrender.com/api
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

### 3.2 Deploy to Vercel

1. Go to [https://vercel.com](https://vercel.com) → New Project
2. Import your repository
3. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
4. Add the environment variables
5. Click **Deploy**

Your frontend URL will be: `https://your-project.vercel.app`

### 3.3 Update CORS on Backend

Add your Vercel URL to `ALLOWED_ORIGINS` in Render's environment variables:
```
ALLOWED_ORIGINS=https://your-project.vercel.app
```

---

## Step 4: QR Code Generation

The admin dashboard generates a QR code automatically.
Each shop's QR code encodes: `https://your-vercel-app.vercel.app/havemore`

Print the QR code and place it at the counter for customers to scan.

---

## Step 5: First Login & Admin Password Reset

1. Open `https://your-vercel-app.vercel.app/admin/login`
2. Log in with:
   - Email: `admin@havemore.com`
   - Password: `Admin@123`
3. **IMMEDIATELY** change your password:
   - Go to Supabase → Table Editor → `admins`
   - Generate a new bcrypt hash at [https://bcrypt-generator.com](https://bcrypt-generator.com) (cost: 12)
   - Update the `password_hash` column

---

## Razorpay Production Setup

1. Sign up at [https://razorpay.com](https://razorpay.com)
2. Complete KYC verification
3. Go to Settings → API Keys → Generate Live Key
4. Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in Render

Razorpay automatically handles:
- UPI
- All major credit/debit cards
- Net banking
- Wallets (Paytm, PhonePe, etc.)

---

## Quick Start (Local Development)

```bash
# 1. Backend
cd backend
cp .env.example .env
# Fill in .env values
npm install
npm run dev

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env.local
# Fill in .env.local values
npm install
npm run dev
```

Open: http://localhost:5173/havemore (Customer)
Open: http://localhost:5173/admin/login (Admin)
