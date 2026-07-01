import api from './api';

const complaintService = {
  analyzeImage: async (imageUri) => {
    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'complaint.jpg',
    });

    const response = await api.post('/complaints/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  submitComplaint: async (complaintData) => {
    const response = await api.post('/complaints', complaintData);
    return response.data.data;
  },

  getMyComplaints: async (page = 1, limit = 10) => {
    const response = await api.get(`/complaints/my?page=${page}&limit=${limit}`);
    return response.data;
  },

  getComplaintById: async (id) => {
    const response = await api.get(`/complaints/${id}`);
    return response.data.data;
  },

  // Admin routes
  getAllComplaints: async (page = 1, limit = 20, filters = {}) => {
    const response = await api.get('/complaints', { params: { page, limit, ...filters } });
    return response.data;
  },

  updateStatus: async (id, status, adminNotes) => {
    const response = await api.put(`/complaints/${id}/status`, { status, adminNotes });
    return response.data.data;
  }
};

export default complaintService;
