import { create } from 'zustand';
import appointmentService from '../services/appointmentService';
import useAuthStore from './authStore';

const useAppointmentStore = create((set, get) => ({
  appointments: [],
  isLoading: false,
  error: null,
  unreadMsgCount: 0, // total appointments with unread messages

  fetchAppointments: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await appointmentService.getMyAppointments();
      const user = useAuthStore.getState().user;
      
      // Calculate unread count based on role
      let unread = 0;
      if (user && data) {
        data.forEach(apt => {
          if (user.role === 'student' && apt.hasUnreadStudent) {
            unread++;
          } else if (user.role === 'teacher' && apt.hasUnreadTeacher) {
            unread++;
          }
        });
      }

      set({ appointments: data || [], unreadMsgCount: unread, isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch appointments', isLoading: false });
    }
  },

  markAppointmentRead: async (id) => {
    try {
      // Optimistically clear the flag locally
      const user = useAuthStore.getState().user;
      set(state => {
        const newAppointments = state.appointments.map(apt => {
          if (apt._id === id) {
            if (user?.role === 'student' && apt.hasUnreadStudent) {
              return { ...apt, hasUnreadStudent: false };
            } else if (user?.role === 'teacher' && apt.hasUnreadTeacher) {
              return { ...apt, hasUnreadTeacher: false };
            }
          }
          return apt;
        });

        let unread = 0;
        if (user) {
          newAppointments.forEach(apt => {
            if (user.role === 'student' && apt.hasUnreadStudent) unread++;
            else if (user.role === 'teacher' && apt.hasUnreadTeacher) unread++;
          });
        }

        return { appointments: newAppointments, unreadMsgCount: unread };
      });

      // Call API
      await appointmentService.markAsRead(id);
    } catch (error) {
      // Background failure is fine, it will refresh next time
    }
  },

  addMessage: (appointmentId, messageObj) => {
    set(state => ({
      appointments: state.appointments.map(apt => {
        if (apt._id === appointmentId) {
          return { ...apt, messages: [...apt.messages, messageObj] };
        }
        return apt;
      })
    }));
  }
}));

export default useAppointmentStore;
