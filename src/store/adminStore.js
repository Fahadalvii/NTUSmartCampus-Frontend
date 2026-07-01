import { create } from 'zustand';
import adminService from '../services/adminService';
import complaintService from '../services/complaintService';

const useAdminStore = create((set, get) => ({
  users: [],
  dashboardStats: null,
  complaintStats: null,
  allComplaints: [],
  isLoading: false,
  error: null,
  usersPagination: null,
  complaintsPagination: null,

  fetchDashboardData: async () => {
    set({ isLoading: true, error: null });
    try {
      const [dashStats, compStats] = await Promise.all([
        adminService.getDashboardSummary(),
        complaintService.getAllComplaints(1, 10, {}) // just get stats for admin overview, actually admin has a special stats endpoint. 
        // Wait, the backend has /api/complaints/stats/summary but we don't have a service for it yet. Let's just fetch dashboard summary.
      ]);
      set({ dashboardStats: dashStats, isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch dashboard data', isLoading: false });
    }
  },

  fetchUsers: async (page = 1, limit = 20, filters = {}, refresh = false) => {
    set({ isLoading: true, error: null });
    try {
      const data = await adminService.getUsers(page, limit, filters);
      set((state) => ({
        users: refresh ? data.data : [...state.users, ...data.data],
        usersPagination: data.pagination,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch users', isLoading: false });
    }
  },

  updateUserRole: async (userId, role) => {
    set({ isLoading: true, error: null });
    try {
      const updatedUser = await adminService.changeUserRole(userId, role);
      set((state) => ({
        users: state.users.map(u => u._id === userId ? updatedUser : u),
        isLoading: false,
      }));
      return { success: true };
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to update user role', isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  },

  updateUserStatus: async (userId, isActive) => {
    set({ isLoading: true, error: null });
    try {
      const updatedUser = await adminService.changeUserStatus(userId, isActive);
      set((state) => ({
        users: state.users.map(u => u._id === userId ? updatedUser : u),
        isLoading: false,
      }));
      return { success: true };
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to update user status', isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  },

  fetchAllComplaints: async (page = 1, limit = 20, filters = {}, refresh = false) => {
    set({ isLoading: true, error: null });
    try {
      const data = await complaintService.getAllComplaints(page, limit, filters);
      set((state) => ({
        allComplaints: refresh ? data.data : [...state.allComplaints, ...data.data],
        complaintsPagination: data.pagination,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch complaints', isLoading: false });
    }
  },

  updateComplaintStatus: async (complaintId, status) => {
    set({ isLoading: true, error: null });
    try {
      const updatedComplaint = await complaintService.updateStatus(complaintId, status, 'Updated by Admin');
      set((state) => ({
        allComplaints: state.allComplaints.map(c => c._id === complaintId ? updatedComplaint : c),
        isLoading: false,
      }));
      return { success: true };
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to update complaint status', isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  }
}));

export default useAdminStore;
