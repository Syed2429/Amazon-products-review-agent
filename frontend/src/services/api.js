import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 30000,
});

export const getBrands = () => api.get('/brands');

export const getBrandDetail = (name) => api.get(`/brands/${encodeURIComponent(name)}`);

export const getReviews = (params = {}) => api.get('/reviews', { params });

export const getStats = () => api.get('/stats');

export const getInsight = (brand) => api.post('/agent/insight', { brand });

export const compareBrands = (brands) => api.post('/agent/compare', { brands });

export const getSummary = (brand) => api.post('/agent/summary', { brand });

export const getAnomalies = (brand) => api.get('/agent/anomalies', { params: { brand } });

export default api;
