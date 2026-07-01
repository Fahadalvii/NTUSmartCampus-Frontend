import { create } from 'zustand';
import api from '../services/api';

const useMapStore = create((set, get) => ({
  // State
  buildings: [],
  selectedBuilding: null,
  floorData: null,
  selectedFloor: 'ground',
  navigationResult: null,
  searchQuery: '',
  searchResults: [],
  isLoading: false,

  // Actions
  fetchBuildings: async () => {
    try {
      set({ isLoading: true });
      const res = await api.get('/map/buildings');
      set({ buildings: res.data.data, isLoading: false });
    } catch (err) {
      console.error('Failed to fetch buildings:', err.message);
      set({ isLoading: false });
    }
  },

  selectBuilding: (building) => {
    set({ selectedBuilding: building, selectedFloor: 'ground', navigationResult: null });
  },

  fetchFloorData: async (buildingId) => {
    try {
      set({ isLoading: true });
      const res = await api.get(`/map/buildings/${buildingId}/floors`);
      set({ floorData: res.data.data, isLoading: false });
    } catch (err) {
      console.error('Failed to fetch floor data:', err.message);
      set({ isLoading: false });
    }
  },

  setFloor: (floor) => {
    set({ selectedFloor: floor });
  },

  navigateToRoom: async (toRoomId) => {
    try {
      set({ isLoading: true });
      const res = await api.get(`/map/navigate?from=gf-entrance-door&to=${toRoomId}`);
      set({ navigationResult: res.data.data, isLoading: false });

      // Auto-switch to the destination floor
      if (res.data.data?.toFloor) {
        set({ selectedFloor: res.data.data.toFloor });
      }
    } catch (err) {
      console.error('Failed to compute navigation:', err.message);
      set({ isLoading: false });
    }
  },

  searchRooms: async (query) => {
    set({ searchQuery: query });
    if (!query || query.length < 2) {
      set({ searchResults: [] });
      return;
    }
    try {
      const res = await api.get(`/map/search?q=${encodeURIComponent(query)}`);
      set({ searchResults: res.data.data || [] });
    } catch (err) {
      console.error('Search failed:', err.message);
    }
  },

  clearNavigation: () => {
    set({ navigationResult: null });
  },

  clearSearch: () => {
    set({ searchQuery: '', searchResults: [] });
  },

  reset: () => {
    set({
      selectedBuilding: null,
      floorData: null,
      selectedFloor: 'ground',
      navigationResult: null,
      searchQuery: '',
      searchResults: [],
    });
  },
}));

export default useMapStore;
