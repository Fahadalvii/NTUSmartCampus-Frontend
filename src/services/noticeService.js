import api from './api';

const noticeService = {
  // filters can be an object { category: '...' } or a plain string or empty
  getNotices: async (page = 1, limit = 20, filters = {}) => {
    const category = typeof filters === 'string' ? filters : (filters?.category || '');
    const queryParams = new URLSearchParams({ page, limit });
    if (category) queryParams.append('category', category);  // only add if non-empty string
    const response = await api.get(`/notices?${queryParams}`);
    return response.data;
  },

  // Send as JSON (no file needed for text-only notices)
  postNotice: async (noticeData) => {
    const response = await api.post('/notices', noticeData, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data.data;
  },

  deleteNotice: async (id) => {
    const response = await api.delete(`/notices/${id}`);
    return response.data.data;
  }
};

export default noticeService;

