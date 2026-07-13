import { create } from "zustand";
import type { Project } from "../models/project";
import * as projectService from "../services/projectService";

interface ProjectState {
  projects: Project[];
  loading: boolean;
  fetchProjects: () => Promise<void>;
  createProject: (name: string) => Promise<void>;
  updateProject: (id: string, name: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  loading: false,

  fetchProjects: async () => {
    set({ loading: true });
    try {
      const projects = await projectService.listProjects();
      set({ projects });
    } finally {
      set({ loading: false });
    }
  },

  createProject: async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    await projectService.createProject(trimmed);
    await get().fetchProjects();
  },

  updateProject: async (id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    await projectService.updateProject(id, trimmed);
    await get().fetchProjects();
  },

  deleteProject: async (id: string) => {
    await projectService.deleteProject(id);
    await get().fetchProjects();
  },
}));
