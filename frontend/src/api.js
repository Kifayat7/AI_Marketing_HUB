import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_BASE });

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => {
    const form = new URLSearchParams();
    form.append('username', email);
    form.append('password', password);
    return api.post('/auth/login', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  },
  me: () => api.get('/auth/me'),
};

// ── Campaigns ──
export const campaignAPI = {
  list: () => api.get('/campaigns'),
  get: (id) => api.get(`/campaigns/${id}`),
  create: (data) => api.post('/campaigns', data),
  update: (id, data) => api.put(`/campaigns/${id}`, data),
  delete: (id) => api.delete(`/campaigns/${id}`),
};

// ── Posts ──
export const postAPI = {
  list: () => api.get('/posts'),
  create: (data) => api.post('/posts', data),
  publish: (id) => api.put(`/posts/${id}/publish`),
};

// ── Analytics ──
export const analyticsAPI = {
  overview: () => api.get('/analytics/overview'),
  posts: () => api.get('/analytics/posts'),
  add: (data) => api.post('/analytics', data),
};

// ── AI ──
export const aiAPI = {
  generateStrategy: (data) => api.post('/ai/strategy', data),
  generateContent: (data) => api.post('/ai/content', data),
  generateCalendar: (data) => api.post('/ai/calendar', data),
};

// ── Messages ──
export const messageAPI = {
  list: () => api.get('/messages'),
  incoming: (data) => api.post('/messages/incoming', data),
  reply: (id, reply) => api.put(`/messages/${id}/reply`, { reply }),
};

export default api;
