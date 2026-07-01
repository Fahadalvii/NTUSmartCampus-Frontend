import axios from 'axios';
import { getToken, clearToken, clearUser } from '../utils/storage';

const api = axios.create({
  // Use 'localhost' for iOS Simulator or Web.
  // Use '10.0.2.2' for Android Emulator.
  // Use your computer's Wi-Fi IPv4 address (e.g., '192.168.1.5') for a Physical Phone.
  baseURL: 'https://fahdiiiii-ntu-smart-campus-api.hf.space/api',
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Handle 401 globally (token expired)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await clearToken();
      await clearUser();
      // Notice: Actual navigation out to AuthStack happens in AppNavigator by observing authStore state.
      // Or we can import authStore.getState().logout() if needed.
    }
    return Promise.reject(error);
  }
);

export default api;
