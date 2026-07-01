import api from './api';

const attendanceService = {
  getTeacherCourses: async () => {
    const response = await api.get('/attendance/courses');
    return response.data.data;
  },

  markAttendance: async (courseId, date, records) => {
    const response = await api.post('/attendance/mark', { courseId, date, records });
    return response.data.data;
  },

  getCourseAttendance: async (courseId) => {
    const response = await api.get(`/attendance/course/${courseId}`);
    return response.data.data;
  },

  getStudentAttendance: async (studentId) => {
    const response = await api.get(`/attendance/student/${studentId}`);
    return response.data.data;
  }
};

export default attendanceService;
