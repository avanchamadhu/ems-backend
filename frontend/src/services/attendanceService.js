import api from './api';

export const getAll = (params) => api.get('/attendance', { params });
export const getById = (id) => api.get(`/attendance/${id}`);
export const mark = (data) => api.post('/attendance', data);
export const update = (id, data) => api.put(`/attendance/${id}`, data);
export const remove = (id) => api.delete(`/attendance/${id}`);
