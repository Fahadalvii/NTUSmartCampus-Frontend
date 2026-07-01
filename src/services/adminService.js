import api from './api';

const adminService = {
  getUsers: async (page = 1, limit = 20, filters = {}) => {
    const response = await api.get('/admin/users', { params: { page, limit, ...filters } });
    return response.data;
  },

  changeUserRole: async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data.data;
  },

  changeUserStatus: async (userId, isActive) => {
    const response = await api.put(`/admin/users/${userId}/status`, { isActive });
    return response.data.data;
  },

  getDashboardSummary: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data.data;
  }
};

export default adminService;
