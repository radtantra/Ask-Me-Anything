import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@ama_settings";

const useSettings = create((set, get) => ({
  isDarkMode: false,
  isHapticEnabled: true,
  isLoaded: false,

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        set({ ...parsed, isLoaded: true });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },

  toggleDarkMode: async () => {
    const next = !get().isDarkMode;
    set({ isDarkMode: next });
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        isDarkMode: next,
        isHapticEnabled: get().isHapticEnabled,
      }),
    );
  },

  toggleHaptic: async () => {
    const next = !get().isHapticEnabled;
    set({ isHapticEnabled: next });
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ isDarkMode: get().isDarkMode, isHapticEnabled: next }),
    );
  },
}));

export default useSettings;
