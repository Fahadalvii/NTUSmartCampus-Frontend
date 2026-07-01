import api from './api';

const academicService = {
  getMyCourses: async () => {
    const response = await api.get('/courses/my-courses');
    return response.data.data;
  },

  getStudentMarks: async (studentId) => {
    const response = await api.get(`/marks/student/${studentId}`);
    return response.data.data;
  }
};

export default academicService;
