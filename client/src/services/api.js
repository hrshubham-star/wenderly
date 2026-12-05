import axios from 'axios';

// Single axios instance used by every page.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wanderly_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token expired, log the user out.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('wanderly_token')) {
      localStorage.removeItem('wanderly_token');
      window.dispatchEvent(new Event('wanderly:logout'));
    }
    return Promise.reject(err);
  }
);

// Extracts a readable message from an axios error.
export const errMsg = (err) => err?.response?.data?.message || err?.message || 'Something went wrong';

export default api;
