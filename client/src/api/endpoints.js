import { apiClient } from './client';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => apiClient.post('/auth/logout'),
  me: () => apiClient.get('/auth/me'),
};

export const servicesApi = {
  list: (params) => apiClient.get('/services', { params }),
  getById: (id) => apiClient.get(`/services/${id}`),
  create: (payload) => apiClient.post('/services', payload),
};

export const providersApi = {
  list: (params) => apiClient.get('/providers', { params }),
  getById: (id) => apiClient.get(`/providers/${id}`),
  myDashboard: () => apiClient.get('/providers/me/dashboard'),
  updateMyProfile: (payload) => apiClient.patch('/providers/me/profile', payload),
  submitOnboarding: (formData) =>
    apiClient.post('/providers/me/onboarding', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const bookingsApi = {
  create: (payload) => apiClient.post('/bookings', payload),
  myBookings: (params) => apiClient.get('/bookings/my', { params }),
  getOne: (id) => apiClient.get(`/bookings/${id}`),
  updateStatus: (id, payload) => apiClient.patch(`/bookings/${id}/status`, payload),
  submitReview: (id, payload) => apiClient.post(`/bookings/${id}/review`, payload),
};

export const walletApi = {
  overview: () => apiClient.get('/wallet'),
  topUp: (payload) => apiClient.post('/wallet/topup', payload),
  payBooking: (payload) => apiClient.post('/wallet/pay', payload),
  receipt: (id) => apiClient.get(`/wallet/transactions/${id}`),
};

export const userApi = {
  updateProfile: (payload) => apiClient.patch('/users/profile', payload),
  addAddress: (payload) => apiClient.post('/users/addresses', payload),
  deleteAddress: (addressId) => apiClient.delete(`/users/addresses/${addressId}`),
  notifications: () => apiClient.get('/users/notifications'),
  markNotificationRead: (id) => apiClient.patch(`/users/notifications/${id}/read`),
};
