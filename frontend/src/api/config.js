// Centralized API configuration
export const API_BASE_URL = import.meta.env.VITE_BACKEND_URL 
  || import.meta.env.VITE_API_URL 
  || import.meta.env.VITE_SOCKET_URL 
  || 'https://swiptory-2.onrender.com';

export const USER_API_URL = `${API_BASE_URL}/api/v1/user`;
export const POST_API_URL = `${API_BASE_URL}/api/v1/post`;

export function getAuthHeader() {
  const token = localStorage.getItem('token');
  return token && token !== 'undefined' ? { Authorization: token } : {};
}
