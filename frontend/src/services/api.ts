import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  
  login: (data: { username: string; password: string }) =>
    api.post('/auth/login', data)
};

// Analysis API
export const analysisAPI = {
  create: (data: any) =>
    api.post('/analysis/create', data),
  
  getMyAnalyses: () =>
    api.get('/analysis/my-analyses'),
  
  getById: (id: string) =>
    api.get(`/analysis/${id}`)
};

// Payment API
export const paymentAPI = {
  getPlans: () =>
    api.get('/payment/plans'),
  
  startTrial: () =>
    api.post('/payment/start-trial'),
  
  createPaymentIntent: (planId: string) =>
    api.post('/payment/create-payment-intent', { planId }),
  
  confirmPayment: (planId: string, paymentIntentId: string) =>
    api.post('/payment/confirm-payment', { planId, paymentIntentId }),
  
  getSubscriptionStatus: () =>
    api.get('/payment/subscription-status')
};

// Admin API
export const adminAPI = {
  getUsers: () =>
    api.get('/admin/users'),
  
  getUserDetails: (id: string) =>
    api.get(`/admin/users/${id}`),
  
  updateSubscription: (id: string, data: any) =>
    api.patch(`/admin/users/${id}/subscription`, data),
  
  getActivities: (page: number = 1, limit: number = 50) =>
    api.get(`/admin/activities?page=${page}&limit=${limit}`),
  
  getStats: () =>
    api.get('/admin/stats'),
  
  deleteUser: (id: string) =>
    api.delete(`/admin/users/${id}`)
};

export default api;
