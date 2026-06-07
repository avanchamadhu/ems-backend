import api from './api';

export const getAll = (params) => api.get('/onboarding', { params });
export const getById = (id) => api.get(`/onboarding/${id}`);
export const create = (data) => api.post('/onboarding', data);
export const update = (id, data) => api.put(`/onboarding/${id}`, data);
export const remove = (id) => api.delete(`/onboarding/${id}`);
