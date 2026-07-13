import { create } from "zustand";
import type { InitFailure } from "../bootstrap/types";
import type { MenuKey } from "../types";

interface AppState {
  activeMenu: MenuKey;
  currentProjectId: string | null;
  dbReady: boolean;
  initFailure: InitFailure | null;
  setActiveMenu: (menu: MenuKey) => void;
  setCurrentProjectId: (projectId: string | null) => void;
  setDbReady: (ready: boolean) => void;
  setInitFailure: (failure: InitFailure | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeMenu: "projects",
  currentProjectId: null,
  dbReady: false,
  initFailure: null,
  setActiveMenu: (menu) => set({ activeMenu: menu }),
  setCurrentProjectId: (projectId) => set({ currentProjectId: projectId }),
  setDbReady: (ready) => set({ dbReady: ready }),
  setInitFailure: (failure) => set({ initFailure: failure }),
}));
