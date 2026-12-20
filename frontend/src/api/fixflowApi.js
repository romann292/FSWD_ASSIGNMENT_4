import api from './client';

/** Drop empty filter values so the backend's strict validation never sees "". */
function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  );
}

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (fullName, email, password) => api.post('/auth/register', { fullName, email, password }),
  me: () => api.get('/auth/me'),
};

export const categoriesApi = {
  listActive: () => api.get('/categories'),
  listAll: () => api.get('/categories/all'),
  create: (category) => api.post('/categories', category),
  update: (id, changes) => api.patch(`/categories/${id}`, changes),
};

export const requestsApi = {
  list: (filters) => api.get('/requests', { params: cleanParams(filters) }),
  get: (id) => api.get(`/requests/${id}`),
  create: (request) => api.post('/requests', request),
  update: (id, changes) => api.patch(`/requests/${id}`, changes),
  cancel: (id) => api.post(`/requests/${id}/cancel`),
  assign: (id, technicianId) => api.post(`/requests/${id}/assign`, { technicianId }),
  start: (id) => api.post(`/requests/${id}/start`),
  resolve: (id, resolutionNote) => api.post(`/requests/${id}/resolve`, { resolutionNote }),
  close: (id) => api.post(`/requests/${id}/close`),
  reopen: (id, reason) => api.post(`/requests/${id}/reopen`, { reason }),
  feedback: (id, rating, comment) =>
    api.post(`/requests/${id}/feedback`, comment ? { rating, comment } : { rating }),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export const healthApi = {
  get: () => api.get('/health'),
};
