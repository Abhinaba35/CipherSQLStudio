import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

if (import.meta.env.DEV) {
  console.log('API Base URL:', API_BASE_URL);
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

apiClient.interceptors.request.use(
  (config) => {
    const method = config.method?.toLowerCase();
    const isAdminRoute = 
      method === 'post' && (
        config.url?.startsWith('/assignments') ||
        config.url?.startsWith('/auth')
      ) ||
      method === 'put' ||
      method === 'delete';
    
    if (isAdminRoute) {
      const adminId = localStorage.getItem('adminId');
      const adminPassword = localStorage.getItem('adminPassword');
      if (adminId && adminPassword) {
        const credentials = btoa(`${adminId}:${adminPassword}`);
        config.headers.Authorization = `Basic ${credentials}`;
      }
    } else {
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!error.response) {
      console.error('Network Error:', error.message);
      console.error('API Base URL:', API_BASE_URL);
      return Promise.reject(new Error(`Cannot connect to server. Please ensure the backend is running on ${API_BASE_URL.replace('/api', '')}`));
    }
    
    const message = error.response?.data?.error || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

export const assignmentAPI = {
  getAll: () => apiClient.get('/assignments'),
  getById: (id) => apiClient.get(`/assignments/${id}`),
  create: (data) => apiClient.post('/assignments', data),
};

export const queryAPI = {
  execute: (data) => apiClient.post('/query/execute', data),
};

export const hintAPI = {
  getHint: (data) => apiClient.post('/hint', data),
};

export const authAPI = {
  login: (username, password) => {
    const testClient = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${btoa(`${username}:${password}`)}`
      }
    });
    
    return testClient.post('/auth/login');
  },
  register: (username, password) => apiClient.post('/auth/register', { username, password }),
};

export const sampleDataAPI = {
  getByAssignmentId: (assignmentId) => apiClient.get(`/sample-data/${assignmentId}`),
};

export default apiClient;


