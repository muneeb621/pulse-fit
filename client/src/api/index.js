import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 25000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthCall = url.startsWith('/auth/');
    if (status === 401 && !isAuthCall) {
      window.dispatchEvent(new CustomEvent('pulsefit:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function apiError(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function fieldErrors(error) {
  const map = {};
  (error?.response?.data?.errors || []).forEach((item) => {
    if (item?.field) map[item.field] = item.message;
  });
  return map;
}

export default api;
