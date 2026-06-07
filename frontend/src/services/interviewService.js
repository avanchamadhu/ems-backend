import api from './api';

export const getAll = (params) => api.get('/interviews', { params });
export const getById = (id) => api.get(`/interviews/${id}`);
export const create = (data) => api.post('/interviews', data);
export const update = (id, data) => api.put(`/interviews/${id}`, data);
export const remove = (id) => api.delete(`/interviews/${id}`);
