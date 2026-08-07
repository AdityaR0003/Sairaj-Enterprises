import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('sairaj_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/')) {
      localStorage.clear();
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// Auth
export const adminLogin = (data) => API.post('/auth/admin/login', data);
export const shopLogin = (data) => API.post('/auth/shop/login', data);
export const shopRegister = (data) => API.post('/auth/shop/register', data);
export const deleteShop = (id) => API.delete(`/auth/shop/${id}`);

// Stock
export const getStock = (params) => API.get('/stock', { params });
export const getBrands = () => API.get('/stock/brands');
export const addStock = (data) => API.post('/stock', data);
export const updateStock = (id, data) => API.put(`/stock/${id}`, data);
export const deleteStock = (id) => API.delete(`/stock/${id}`);

// Orders
export const placeOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my');
export const getAllOrders = (params) => API.get('/orders', { params });
export const updateOrderStatus = (id, data) => API.put(`/orders/${id}/status`, data);
export const updateOrderItems = (id, data) => API.put(`/orders/${id}/items`, data);
export const cancelOrder = (id) => API.put(`/orders/${id}/cancel`);
export const getDashboard = () => API.get('/orders/dashboard');

// Notifications
export const getNotifications = () => API.get('/notifications');
export const markNotificationsRead = () => API.put('/notifications/read');
export const markSingleNotificationRead = (id) => API.put(`/notifications/${id}/read`);

// Catalogues
export const getCatalogues = (params) => API.get('/catalogues', { params });
export const addCatalogue = (data) => API.post('/catalogues', data);
export const updateCatalogue = (id, data) => API.put(`/catalogues/${id}`, data);
export const deleteCatalogue = (id) => API.delete(`/catalogues/${id}`);

export default API;
