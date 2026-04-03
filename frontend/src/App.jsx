import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Suspense, lazy } from 'react';

// Layouts
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

// Context
import { ShopProvider } from './context/ShopContext';

// Auth guards
import ProtectedRoute from './components/ProtectedRoute';

// Customer pages
import ShopLanding from './pages/customer/ShopLanding';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderConfirmed from './pages/customer/OrderConfirmed';
import TrackOrder from './pages/customer/TrackOrder';

// Admin pages (lazy)
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminMenu = lazy(() => import('./pages/admin/AdminMenu'));
const AdminQueue = lazy(() => import('./pages/admin/AdminQueue'));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'));

// Super admin pages (lazy)
const SuperAdminLogin = lazy(() => import('./pages/superadmin/SuperAdminLogin'));
const SuperAdminDashboard = lazy(() => import('./pages/superadmin/SuperAdminDashboard'));
const SuperAdminCreateShop = lazy(() => import('./pages/superadmin/SuperAdminCreateShop'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--shop-primary)' }} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#fff',
            color: '#1F2937',
            boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
            borderRadius: '12px',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
            border: '1px solid #E5E7EB',
          },
          success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
        }}
      />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ─── Root redirect ─────────────────────────────────────────────── */}
          <Route index element={<Navigate to="/admin/login" replace />} />

          {/* ─── Customer UI (slug-based) ──────────────────────────────────── */}
          <Route path="/:slug" element={<ShopProvider><CustomerLayout /></ShopProvider>}>
            <Route index element={<ShopLanding />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order/:orderId" element={<OrderConfirmed />} />
            <Route path="track/:orderId" element={<TrackOrder />} />
          </Route>

          {/* ─── Admin Panel ───────────────────────────────────────────────── */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="menu" element={<AdminMenu />} />
            <Route path="queue" element={<AdminQueue />} />
            <Route path="analytics" element={<AdminAnalytics />} />
          </Route>

          {/* ─── Super Admin (hidden) ──────────────────────────────────────── */}
          <Route path="/super-admin" element={<SuperAdminLogin />} />
          <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />
          <Route path="/super-admin/create-shop" element={<SuperAdminCreateShop />} />

          {/* ─── 404 ───────────────────────────────────────────────────────── */}
          <Route path="*" element={
            <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
              <div className="text-5xl mb-4">🔍</div>
              <h1 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--text)' }}>Page not found</h1>
              <a href="/" className="btn btn-primary mt-4">Go Home</a>
            </div>
          } />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
