import api from './api';

const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data.data;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data.data;
  },

  updatePushToken: async (token) => {
    const response = await api.put('/auth/push-token', { expoPushToken: token });
    return response.data.data;
  }
};

export default authService;
