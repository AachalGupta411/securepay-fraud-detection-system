import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '';

export const apiClient = axios.create({
  baseURL: baseURL ? `${baseURL}/api` : '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail = error?.response?.data?.detail;
    if (detail) {
      error.message = typeof detail === 'string' ? detail : JSON.stringify(detail);
    }
    return Promise.reject(error);
  }
);

export const transactionsApi = {
  list: (params) => apiClient.get('/transactions', { params }).then((r) => r.data),
  get: (id) => apiClient.get(`/transactions/${id}`).then((r) => r.data),
  create: (payload) => apiClient.post('/transactions', payload).then((r) => r.data),
  simulate: (count = 10) =>
    apiClient.post('/transactions/simulate', { count }).then((r) => r.data),
  explain: (id) => apiClient.get(`/transactions/${id}/explain`).then((r) => r.data),
  exportUrl: () => `${apiClient.defaults.baseURL}/transactions/export`,
};

export const alertsApi = {
  list: (params) =>
    apiClient
      .get('/alerts', { params, paramsSerializer: { indexes: null } })
      .then((r) => r.data),
  acknowledge: (id) => apiClient.post(`/alerts/${id}/ack`).then((r) => r.data),
  action: (id, action) =>
    apiClient.post(`/alerts/${id}/action`, { action }).then((r) => r.data),
};

export const analyticsApi = {
  stats: () => apiClient.get('/analytics/stats').then((r) => r.data),
  full: () => apiClient.get('/analytics').then((r) => r.data),
  pipeline: () => apiClient.get('/analytics/pipeline').then((r) => r.data),
};

export const usersApi = {
  list: (params) => apiClient.get('/users', { params }).then((r) => r.data),
  get: (id) => apiClient.get(`/users/${id}`).then((r) => r.data),
  transactions: (id) =>
    apiClient.get(`/users/${id}/transactions`).then((r) => r.data),
  create: (payload) => apiClient.post('/users', payload).then((r) => r.data),
};

export const healthApi = {
  services: () => apiClient.get('/health/services').then((r) => r.data),
};

export const scenariosApi = {
  list: () => apiClient.get('/scenarios').then((r) => r.data),
  run: (key) => apiClient.post('/scenarios/run', { key }).then((r) => r.data),
};

export const reportsApi = {
  transactionsPdf: () => `${apiClient.defaults.baseURL}/reports/transactions.pdf`,
  alertsPdf: () => `${apiClient.defaults.baseURL}/reports/alerts.pdf`,
  analyticsPdf: () => `${apiClient.defaults.baseURL}/reports/analytics.pdf`,
};
