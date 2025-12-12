import axios from 'axios';

// Detektuj IP adresu za pristup sa mobilnih uređaja
const getApiUrl = () => {
  // Ako je definisan u .env, koristi taj
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // Ako je na localhost, pokušaj da detektuješ IP adresu
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    // Koristi hostname iz browser-a ako je dostupan
    const hostname = window.location.hostname;
    // Ako je localhost, pokušaj da koristiš IP adresu iz URL-a ili default na 127.0.0.1
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://127.0.0.1:8000/api';
    }
    // Ako je IP adresa, koristi je
    return `http://${hostname}:8000/api`;
  }
  
  // Ako je pristup preko IP adrese ili domene, koristi tu adresu
  const protocol = window.location.protocol;
  const hostname = window.location.hostname;
  const port = window.location.port || (protocol === 'https:' ? '443' : '80');
  
  // Ako je frontend na portu 3000, backend je verovatno na 8000
  if (port === '3000' || port === '4000') {
    return `${protocol}//${hostname}:8000/api`;
  }
  
  return `${protocol}//${hostname}:${port}/api`;
};

const API_URL = getApiUrl();

// Debug: log API URL
console.log('API URL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      message: error.message,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
      status: error.response?.status,
      data: error.response?.data,
    });
    return Promise.reject(error);
  }
);

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const authService = {
  register: (data) => api.post('/register', data),
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
  me: () => api.get('/me'),
};

// Companies
export const companyService = {
  getAll: () => api.get('/companies'),
  getById: (id) => api.get(`/companies/${id}`),
  create: (data) => api.post('/companies', data),
  update: (id, data) => api.put(`/companies/${id}`, data),
  delete: (id) => api.delete(`/companies/${id}`),
};

// Repairs
export const repairService = {
  getAll: (params) => api.get('/repairs', { params }),
  getById: (id) => api.get(`/repairs/${id}`),
  create: (data) => api.post('/repairs', data),
  update: (id, data) => api.put(`/repairs/${id}`, data),
  delete: (id) => api.delete(`/repairs/${id}`),
};

// Statistics
export const statisticsService = {
  getStats: () => api.get('/statistics'),
  getCompanyStats: (id) => api.get(`/statistics/company/${id}`),
};

// Phone Calls
export const phoneCallService = {
  getAll: (params) => api.get('/phone-calls', { params }),
  getById: (id) => api.get(`/phone-calls/${id}`),
  create: (data) => api.post('/phone-calls', data),
  update: (id, data) => api.put(`/phone-calls/${id}`, data),
  delete: (id) => api.delete(`/phone-calls/${id}`),
};

// Appointments
export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};

// Admin
export const adminService = {
  createUser: (data) => api.post('/admin/users', data),
  listUsers: () => api.get('/admin/users'),
  listAllCompanies: () => api.get('/admin/companies'),
};

export default api;

