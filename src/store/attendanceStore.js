import { create } from 'zustand';
import attendanceService from '../services/attendanceService';

const useAttendanceStore = create((set) => ({
  teacherCourses: [],
  studentAttendanceSummary: [],
  courseAttendanceSummary: [],
  isLoading: false,
  error: null,

  fetchTeacherCourses: async () => {
    set({ isLoading: true, error: null });
    try {
      const courses = await attendanceService.getTeacherCourses();
      set({ teacherCourses: courses, isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch courses', isLoading: false });
    }
  },

  fetchStudentAttendance: async (studentId) => {
    set({ isLoading: true, error: null });
    try {
      const summary = await attendanceService.getStudentAttendance(studentId);
      set({ studentAttendanceSummary: summary, isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch attendance summary', isLoading: false });
    }
  },

  fetchCourseAttendance: async (courseId) => {
    set({ isLoading: true, error: null });
    try {
      const summary = await attendanceService.getCourseAttendance(courseId);
      set({ courseAttendanceSummary: summary, isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch course attendance', isLoading: false });
    }
  },

  submitAttendance: async (courseId, date, records) => {
    set({ isLoading: true, error: null });
    try {
      await attendanceService.markAttendance(courseId, date, records);
      set({ isLoading: false });
      return { success: true };
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to mark attendance', isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  },
}));

export default useAttendanceStore;
