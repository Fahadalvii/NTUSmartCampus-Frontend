import { create } from 'zustand';
import academicService from '../services/academicService';

const useAcademicStore = create((set) => ({
  enrolledCourses: [],
  studentMarks: [],
  isLoadingCourses: false,
  isLoadingMarks: false,
  error: null,

  fetchMyCourses: async () => {
    set({ isLoadingCourses: true, error: null });
    try {
      const courses = await academicService.getMyCourses();
      set({ enrolledCourses: courses, isLoadingCourses: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch courses', isLoadingCourses: false });
    }
  },

  fetchStudentMarks: async (studentId) => {
    set({ isLoadingMarks: true, error: null });
    try {
      const marks = await academicService.getStudentMarks(studentId);
      set({ studentMarks: marks, isLoadingMarks: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch marks', isLoadingMarks: false });
    }
  },
}));

export default useAcademicStore;
