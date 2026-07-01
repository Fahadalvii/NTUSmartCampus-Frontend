import api from './api';

const healthService = {
  bookAppointment: async (appointmentData) => {
    const response = await api.post('/health/appointments', appointmentData);
    return response.data.data;
  },

  getMyAppointments: async () => {
    const response = await api.get('/health/appointments/my');
    return response.data.data;
  },

  analyzeReport: async (fileUri) => {
    const formData = new FormData();
    formData.append('document', {
      uri: fileUri,
      type: 'application/pdf', // or image/jpeg depending on what user picks
      name: 'medical_report.pdf',
    });

    const response = await api.post('/health/analyze-report', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  // Admin
  getAllAppointments: async (page = 1, limit = 20) => {
    const response = await api.get(`/health/appointments?page=${page}&limit=${limit}`);
    return response.data;
  },

  updateAppointment: async (id, status, physicianNotes) => {
    const response = await api.put(`/health/appointments/${id}`, { status, physicianNotes });
    return response.data.data;
  }
};

export default healthService;
