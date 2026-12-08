import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Replace with your computer's IP
const BASE_URL = `${process.env.EXPO_PUBLIC_BASE_URL}/api`;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Request Interceptor: Before each request, automatically retrieve Token from SecureStore and add to Header
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('userToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: Unified handling of 401 errors (optional, mainly for debugging)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;