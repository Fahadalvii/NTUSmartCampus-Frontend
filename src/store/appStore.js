import { create } from 'zustand';

const useAppStore = create((set) => ({
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),
  
  toast: null,
  showToast: (message, type = 'success') => {
    set({ toast: { message, type } });
    setTimeout(() => {
      set({ toast: null });
    }, 3000);
  },
  hideToast: () => set({ toast: null }),
}));

export default useAppStore;
