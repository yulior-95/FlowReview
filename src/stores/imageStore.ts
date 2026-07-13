import { create } from "zustand";
import type { ProjectImage } from "../models/image";
import * as imageService from "../services/imageService";
import * as imageImportService from "../services/imageImportService";

interface ImageState {
  images: ProjectImage[];
  loading: boolean;
  importing: boolean;
  fetchImages: (projectId: string) => Promise<void>;
  importImages: (
    projectId: string,
    paths: string[],
  ) => Promise<imageImportService.ImportImageResult>;
}

export const useImageStore = create<ImageState>((set, get) => ({
  images: [],
  loading: false,
  importing: false,

  fetchImages: async (projectId: string) => {
    set({ loading: true });
    try {
      const images = await imageService.listImagesByProject(projectId);
      set({ images });
    } finally {
      set({ loading: false });
    }
  },

  importImages: async (projectId: string, paths: string[]) => {
    set({ importing: true });
    try {
      const resolvedPaths = await imageImportService.resolveImportPaths(paths);
      const result = await imageImportService.importImagesToProject(
        projectId,
        resolvedPaths,
      );
      await get().fetchImages(projectId);
      return result;
    } finally {
      set({ importing: false });
    }
  },
}));
