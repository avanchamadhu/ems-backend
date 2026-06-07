import api from './api';

export const getAll    = (params)       => api.get('/offers', { params });
export const getById   = (id)           => api.get(`/offers/${id}`);
export const create    = (data)         => api.post('/offers', data);
export const update    = (id, data)     => api.put(`/offers/${id}`, data);
export const remove    = (id)           => api.delete(`/offers/${id}`);
export const sendOffer = (id)           => api.patch(`/offers/${id}/send`);
export const accept    = (id)           => api.patch(`/offers/${id}/accept`);
export const reject    = (id)           => api.patch(`/offers/${id}/reject`);
