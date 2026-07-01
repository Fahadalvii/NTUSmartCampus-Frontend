import api from './api';

const appointmentService = {
  /** Book a new appointment with a teacher */
  bookAppointment: async (appointmentData) => {
    const response = await api.post('/appointments', appointmentData);
    return response.data.data;
  },

  /** Get current user's appointments (student sees own, teacher sees theirs) */
  getMyAppointments: async () => {
    const response = await api.get('/appointments/my');
    return response.data.data;
  },

  /** Teacher: confirm/cancel/complete an appointment */
  respondToAppointment: async (id, status, teacherResponse) => {
    const response = await api.put(`/appointments/${id}/respond`, { status, teacherResponse });
    return response.data.data;
  },

  /** Send a message in an appointment thread (student or teacher) */
  sendMessage: async (appointmentId, text) => {
    const response = await api.post(`/appointments/${appointmentId}/messages`, { text });
    return response.data.data;
  },

  /** Fetch all teachers (used by student when booking) */
  getTeachers: async () => {
    const response = await api.get('/auth/teachers');
    return response.data.data;
  },

  /** Mark an appointment's messages as read */
  markAsRead: async (appointmentId) => {
    const response = await api.put(`/appointments/${appointmentId}/read`);
    return response.data.data;
  },

  getOfficeHours: async (teacherId) => {
    const response = await api.get(`/appointments/office-hours/${teacherId}`);
    return response.data.data;
  },

  setOfficeHours: async (hoursArray) => {
    const response = await api.put('/appointments/office-hours', { hours: hoursArray });
    return response.data.data;
  },
};

export default appointmentService;
