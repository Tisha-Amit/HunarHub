import axios from 'axios';

// In dev: Vite proxy handles /api → localhost:5000
// In production (Vercel): call Render backend directly
const RENDER_BACKEND = 'https://hunarhub-0buw.onrender.com';
const isLocalhost = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

// Resolve base URL: env var takes priority, then auto-detect
let baseURL = import.meta.env.VITE_API_URL;
if (!baseURL) {
  baseURL = isLocalhost ? '/api' : `${RENDER_BACKEND}/api`;
}
// Safety: ensure baseURL ends with /api (in case env var was set without it)
if (!baseURL.endsWith('/api')) {
  baseURL = baseURL.replace(/\/$/, '') + '/api';
}

const API = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('hunarhub_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hunarhub_token');
      localStorage.removeItem('hunarhub_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Categories
export const getCategories = () => API.get('/categories');

// Entrepreneurs
export const getEntrepreneurs = (params) => API.get('/entrepreneurs', { params });
export const getEntrepreneur = (id) => API.get(`/entrepreneurs/${id}`);
export const getMyProfile = () => API.get('/entrepreneurs/me');
export const createOrUpdateProfile = (data) => API.post('/entrepreneurs/profile', data);
export const toggleAvailability = () => API.put('/entrepreneurs/availability');

// Products
export const getProducts = (params) => API.get('/products', { params });
export const getProduct = (id) => API.get(`/products/${id}`);
export const getMyProducts = () => API.get('/products/mine');
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// Services
export const createServiceRequest = (data) => API.post('/services', data);
export const getMyServiceRequests = () => API.get('/services/mine');
export const getIncomingRequests = () => API.get('/services/incoming');
export const updateServiceStatus = (id, status) => API.put(`/services/${id}/status`, { status });
export const cancelServiceRequest = (id) => API.put(`/services/${id}/cancel`);

// Orders
export const createOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/mine');
export const getEntrepreneurOrders = () => API.get('/orders/entrepreneur');
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}/status`, { status });

// Reviews
export const createReview = (data) => API.post('/reviews', data);
export const getReviews = (entrepreneurId) => API.get(`/reviews/entrepreneur/${entrepreneurId}`);

// Admin
export const adminGetEntrepreneurs = (params) => API.get('/admin/entrepreneurs', { params });
export const adminApproveEntrepreneur = (id, approved) => API.put(`/admin/entrepreneurs/${id}/approve`, { approved });
export const adminGetAnalytics = () => API.get('/admin/analytics');
export const adminGetOrders = () => API.get('/admin/orders');
export const adminGetUsers = () => API.get('/admin/users');

export default API;
