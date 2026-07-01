import { create } from 'zustand';
import { saveToken, saveUser, clearToken, clearUser, getToken, getUser } from '../utils/storage';
import authService from '../services/authService';

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isInitialized: false,
  isLoading: false,

  initAuth: async () => {
    try {
      const token = await getToken();
      const user = await getUser();
      
      if (token && user) {
        set({ token, user, isInitialized: true });
        // Optionally verify token via /api/auth/me
        try {
          const verifiedUser = await authService.getMe();
          set({ user: verifiedUser });
          await saveUser(verifiedUser);
        } catch (e) {
          // If 401, token is invalid
          get().logout();
        }
      } else {
        set({ isInitialized: true });
      }
    } catch (e) {
      set({ isInitialized: true });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const data = await authService.login(email, password);
      await saveToken(data.token);
      await saveUser(data.user);
      set({ user: data.user, token: data.token, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.message || 'Login failed' };
    }
  },

  register: async (userData) => {
    set({ isLoading: true });
    try {
      const data = await authService.register(userData);
      await saveToken(data.token);
      await saveUser(data.user);
      set({ user: data.user, token: data.token, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.message || 'Registration failed' };
    }
  },

  updateUser: async (data) => {
    set({ user: { ...get().user, ...data } });
    await saveUser(get().user);
  },

  logout: async () => {
    await clearToken();
    await clearUser();
    set({ user: null, token: null });
  },
}));

export default useAuthStore;
