import api from './api';

export const getAll = (params) => api.get('/jobs', { params });
export const getById = (id) => api.get(`/jobs/${id}`);
export const create = (data) => api.post('/jobs', data);
export const update = (id, data) => api.put(`/jobs/${id}`, data);
export const closeJob = (id) => api.patch(`/jobs/${id}/close`);
export const remove = (id) => api.delete(`/jobs/${id}`);
