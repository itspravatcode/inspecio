import { create } from "zustand";

type DarkModeStore = {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
};

export const useDarkModeStore = create<DarkModeStore>((set) => ({
  // Initialize isDarkMode from localStorage, default to false if not set
  isDarkMode: localStorage.getItem("darkMode") === "true",
  toggleDarkMode: () =>
    set((state) => {
      const newMode = !state.isDarkMode;
      localStorage.setItem("darkMode", newMode.toString());
      return { isDarkMode: newMode };
    }),
}));
