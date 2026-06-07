import api from './api';

export const login = (credentials) => api.post('/auth/login', credentials);
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const changePassword = (data) => api.post('/auth/change-password', data);
