import { create } from 'zustand';
import complaintService from '../services/complaintService';

const useComplaintStore = create((set, get) => ({
  complaints: [],
  isLoading: false,
  error: null,
  pagination: null,

  fetchMyComplaints: async (page = 1, limit = 10, refresh = false) => {
    set({ isLoading: true, error: null });
    try {
      const data = await complaintService.getMyComplaints(page, limit);
      set((state) => ({
        complaints: refresh ? data.data : [...state.complaints, ...data.data],
        pagination: data.pagination,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch complaints', isLoading: false });
    }
  },

  submitComplaint: async (complaintData) => {
    set({ isLoading: true, error: null });
    try {
      const newComplaint = await complaintService.submitComplaint(complaintData);
      set((state) => ({
        complaints: [newComplaint, ...state.complaints],
        isLoading: false,
      }));
      return { success: true, data: newComplaint };
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to submit complaint', isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  },
}));

export default useComplaintStore;
