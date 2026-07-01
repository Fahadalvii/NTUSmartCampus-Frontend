import { create } from 'zustand';
import noticeService from '../services/noticeService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_READ_KEY = 'notices_last_read_count';

const useNoticeStore = create((set, get) => ({
  notices: [],
  isLoading: false,
  error: null,
  pagination: null,
  unreadCount: 0,   // number of notices not yet seen by the student

  // Load last-read count from storage and compute unread on init
  initUnread: async () => {
    try {
      const stored = await AsyncStorage.getItem(LAST_READ_KEY);
      const lastReadCount = stored ? parseInt(stored, 10) : 0;
      const current = get().notices.length;
      set({ unreadCount: Math.max(0, current - lastReadCount) });
    } catch (_) {}
  },

  // Call when student opens the Notices tab — marks everything as read
  markAllRead: async () => {
    const count = get().notices.length;
    set({ unreadCount: 0 });
    try {
      await AsyncStorage.setItem(LAST_READ_KEY, String(count));
    } catch (_) {}
  },

  fetchNotices: async (page = 1, limit = 20, filters = {}, refresh = false) => {
    set({ isLoading: true, error: null });
    try {
      const data = await noticeService.getNotices(page, limit, filters);

      const dummyNotices = [
        {
          _id: 'd1',
          title: 'Campus Main Gate Maintenance',
          body: 'The main campus gate will be closed for maintenance this weekend. Please use Gate 2.',
          category: 'General',
          priority: 'Normal',
          createdAt: new Date().toISOString(),
        },
        {
          _id: 'd2',
          title: 'Severe Weather Warning',
          body: 'Classes will be shifted online tomorrow due to expected severe weather conditions. Stay safe.',
          category: 'Emergency',
          priority: 'High',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          _id: 'd3',
          title: 'Annual Sports Gala 2026',
          body: 'Registrations are now open for the annual sports gala. Contact your society heads.',
          category: 'Event',
          priority: 'Normal',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
        },
      ];

      const serverNotices = data?.data && data.data.length > 0 ? data.data : null;
      const noticesFromServer = serverNotices || dummyNotices;

      set((state) => {
        const newNotices = refresh ? noticesFromServer : [...state.notices, ...noticesFromServer];
        return {
          notices: newNotices,
          pagination: data?.pagination || {},
          isLoading: false,
        };
      });

      // After updating notices, recompute unread count from stored last-read
      get().initUnread();
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch notices', isLoading: false });
    }
  },

  postNotice: async (noticeData) => {
    set({ isLoading: true, error: null });
    try {
      const newNotice = await noticeService.postNotice(noticeData);
      set((state) => ({
        notices: [newNotice, ...state.notices],
        // New notice posted — bump unread count for everyone
        unreadCount: state.unreadCount + 1,
        isLoading: false,
      }));
      return { success: true, data: newNotice };
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to post notice', isLoading: false });
      return { success: false, error: error.response?.data?.message || 'Failed to post notice' };
    }
  },
}));

export default useNoticeStore;
