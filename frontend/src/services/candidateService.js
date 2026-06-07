import api from './api';

export const getAll = (params) => api.get('/candidates', { params });
export const getById = (id) => api.get(`/candidates/${id}`);
export const remove = (id) => api.delete(`/candidates/${id}`);
export const updateStatus = (id, status) => api.patch(`/candidates/${id}/status`, { status });

export const create = (candidateData, resumeFile) => {
  const formData = new FormData();
  formData.append('candidate', new Blob([JSON.stringify(candidateData)], { type: 'application/json' }));
  if (resumeFile) formData.append('resume', resumeFile);
  return api.post('/candidates', formData, { headers: { 'Content-Type': undefined } });
};

export const update = (id, candidateData, resumeFile) => {
  const formData = new FormData();
  formData.append('candidate', new Blob([JSON.stringify(candidateData)], { type: 'application/json' }));
  if (resumeFile) formData.append('resume', resumeFile);
  return api.put(`/candidates/${id}`, formData, { headers: { 'Content-Type': undefined } });
};

export const downloadResume = (id) =>
  api.get(`/candidates/${id}/resume`, { responseType: 'blob' });
