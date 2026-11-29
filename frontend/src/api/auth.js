import axios from 'axios';
import { USER_API_URL } from './config';

export async function registerUser({ username, password, email }) {
  try {
    const response = await axios.post(`${USER_API_URL}/register`, {
      username,
      email,
      password
    });

    const token = response.data.token;
    if (token) {
      const expirationTime = Date.now() + 60 * 60 * 1000 * 60;
      localStorage.setItem("token", token);
      localStorage.setItem("tokenExpiration", String(expirationTime));
    }

    return response.data;
  } catch (error) {
    return error?.response?.data || { success: false, errorMessage: 'Unable to reach the server' };
  }
}

export async function loginUser({ username, password }) {
  try {
    const response = await axios.post(`${USER_API_URL}/login`, {
      username,
      password
    });
    
    const token = response.data.token;
    if (token) {
      const expirationTime = Date.now() + 60 * 60 * 1000 * 60;
      localStorage.setItem("token", token);
      localStorage.setItem("tokenExpiration", expirationTime);

      setTimeout(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("tokenExpiration");
      }, 60 * 60 * 1000 * 60);
    }

    return response.data;
  } catch (error) {
    return error?.response?.data || { success: false, errorMessage: 'Unable to reach the server' };
  }
}
