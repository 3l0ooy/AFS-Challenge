import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login',    data),
  getMe:    ()     => api.get('/auth/me'),
};

// ── Todos ─────────────────────────────────────────────────────
export const todosAPI = {
  getAll:  (params) => api.get('/todos',             { params }),
  getOne:  (id)     => api.get(`/todos/${id}`),
  create:  (data)   => api.post('/todos',             data),
  update:  (id, data) => api.patch(`/todos/${id}`,   data),
  toggle:  (id)     => api.patch(`/todos/${id}/toggle`),
  delete:  (id)     => api.delete(`/todos/${id}`),
};

export default api;
