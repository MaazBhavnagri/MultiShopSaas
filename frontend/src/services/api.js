import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT for admin routes
api.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('admin_token');
  if (adminToken && config.url?.startsWith('/admin')) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  }
  // Super admin token
  const superToken = localStorage.getItem('super_admin_token');
  if (superToken && config.url?.startsWith('/super-admin')) {
    config.headers['X-Super-Admin-Token'] = superToken;
  }
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      localStorage.removeItem('admin_token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

// ─── Shop API ─────────────────────────────────────────────────────────────────
export const getShop = (slug) => api.get(`/shop/${slug}`).then((r) => r.data.data);

// ─── Menu API ─────────────────────────────────────────────────────────────────
export const getMenu = (shopId) => api.get(`/menu/${shopId}`).then((r) => r.data.data);

// ─── Order API ────────────────────────────────────────────────────────────────
export const createOrder = (payload) => api.post('/order/create', payload).then((r) => r.data.data);
export const getOrderStatus = (orderId) =>
  api.get(`/order/${orderId}/status`).then((r) => r.data.data);

// ─── Queue API ────────────────────────────────────────────────────────────────
export const getQueue = (shopId) => api.get(`/queue/${shopId}`).then((r) => r.data.data);

// ─── Payment API ──────────────────────────────────────────────────────────────
export const createPaymentOrder = (payload) =>
  api.post('/payment/create', payload).then((r) => r.data.data);
export const verifyPayment = (payload) =>
  api.post('/payment/verify', payload).then((r) => r.data);

// ─── Admin API ────────────────────────────────────────────────────────────────
export const adminLogin = (credentials) =>
  api.post('/admin/login', credentials).then((r) => r.data.data);
export const adminMe = () => api.get('/admin/me').then((r) => r.data.data);

export const getAdminOrders = (params) =>
  api.get('/admin/orders', { params }).then((r) => r.data.data);
export const updateOrderStatus = (orderId, status) =>
  api.patch(`/admin/orders/${orderId}`, { status }).then((r) => r.data.data);

export const getAdminMenu = () => api.get('/admin/menu').then((r) => r.data.data);
export const getAdminCategories = () => api.get('/admin/menu/categories').then((r) => r.data.data);
export const createCategory = (data) =>
  api.post('/admin/menu/categories', data).then((r) => r.data.data);
export const createMenuItem = (data) => api.post('/admin/menu', data).then((r) => r.data.data);
export const updateMenuItem = (id, data) =>
  api.put(`/admin/menu/${id}`, data).then((r) => r.data.data);
export const deleteMenuItem = (id) => api.delete(`/admin/menu/${id}`).then((r) => r.data);

export const getAdminQueue = () => api.get('/admin/queue').then((r) => r.data.data);
export const advanceQueue = () => api.post('/admin/queue/advance').then((r) => r.data);

export const getAnalytics = (date) =>
  api.get('/admin/analytics', { params: date ? { date } : {} }).then((r) => r.data.data);

// ─── Super Admin API ──────────────────────────────────────────────────────────
export const verifySuperAdmin = (token) =>
  api.post('/super-admin/verify', { token }).then((r) => r.data);
export const getSuperAdminShops = () =>
  api.get('/super-admin/shops').then((r) => r.data.data);
export const createSuperAdminShop = (data) =>
  api.post('/super-admin/shops', data).then((r) => r.data.data);
export const toggleShop = (shopId) =>
  api.patch(`/super-admin/shops/${shopId}/toggle`).then((r) => r.data.data);

export default api;
