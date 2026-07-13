import { appDataDir, join } from "@tauri-apps/api/path";

export async function getProjectImagesDir(projectId: string): Promise<string> {
  const baseDir = await appDataDir();
  return join(baseDir, "projects", projectId, "images");
}
