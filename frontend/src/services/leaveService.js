import api from './api';

export const getAll = (params) => api.get('/leaves', { params });
export const getById = (id) => api.get(`/leaves/${id}`);
export const apply = (data) => api.post('/leaves', data);
export const approve = (id, approvedById) => api.patch(`/leaves/${id}/approve`, { approvedById });
export const reject = (id) => api.patch(`/leaves/${id}/reject`);
export const cancel = (id) => api.patch(`/leaves/${id}/cancel`);
export const remove = (id) => api.delete(`/leaves/${id}`);
