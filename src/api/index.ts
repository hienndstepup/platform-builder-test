import axios from 'axios';

// Get the API base URL from environment variables
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://platform-builder-api.hacknao.edu.vn';
const API_URL = `${API_BASE_URL}/api/v1`;

// Create an axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for authentication
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Log request details
    // console.log('Request config:', {
    //   method: config.method,
    //   url: config.url,
    //   headers: config.headers,
    //   data: config.data
    // });
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('accessToken');
    }
    return Promise.reject(error);
  }
);

// Generic GET request
export const get = async (url: string, config: any) => {
  return api.get(url, config);
};

// Generic POST request
export const post = async (url: string, data: any, config: any) => {
  return api.post(url, data, {
    ...config,
    method: 'POST', // Explicitly set the method
  });
};

// Generic PUT request
export const put = async (url: string, data: any, config: any) => {
  return api.put(url, data, config);
};

// Generic DELETE request
export const del = async (url: string, config: any) => {
  return api.delete(url, config);
};

// Generic PATCH request
export const patch = async (url: string, data: any, config: any) => {
  return api.patch(url, data, config);
};

export const apiGlobal = {
  get: get,
  post: post,
  put: put,
  patch: patch,
  delete: del,
};

export default api;

