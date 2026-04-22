import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Ensure cookies are sent with requests for cross-origin if needed, but for same-origin,
  // the browser sends them automatically.
  withCredentials: true,
});

// Request interceptor to add auth token - REMOVED for httpOnly cookies
// api.interceptors.request.use(
//   (config) => {
//     const token = Cookies.get('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('API Response 401: Removing user cookie and redirecting to login.');
      Cookies.remove('user'); // Only remove the user cookie, as JWT is httpOnly
      // We don't remove the 'jwt' cookie here as it's httpOnly and not accessible by JS.
      // The backend should handle invalidating it or the browser will eventually remove expired.
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;