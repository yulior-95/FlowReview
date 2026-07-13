import { copyFile, exists, mkdir, readDir, stat } from "@tauri-apps/plugin-fs";
import { basename, join } from "@tauri-apps/api/path";
import * as imageService from "./imageService";
import { getProjectImagesDir } from "../utils/projectPath";
import { isAllowedImageFile } from "../utils/imageFile";

export interface ImportImageResult {
  imported: number;
  skipped: number;
  duplicateNames: string[];
}

async function ensureProjectImagesDir(projectId: string): Promise<string> {
  const destDir = await getProjectImagesDir(projectId);
  if (!(await exists(destDir))) {
    await mkdir(destDir, { recursive: true });
  }
  return destDir;
}

async function collectImagePathsFromDirectory(
  dirPath: string,
): Promise<string[]> {
  const result: string[] = [];
  const entries = await readDir(dirPath);

  for (const entry of entries) {
    if (entry.name.startsWith(".")) {
      continue;
    }

    const fullPath = await join(dirPath, entry.name);

    if (entry.isDirectory) {
      result.push(...(await collectImagePathsFromDirectory(fullPath)));
      continue;
    }

    if (entry.isFile && isAllowedImageFile(entry.name)) {
      result.push(fullPath);
    }
  }

  return result;
}

async function collectImagePathsFromEntry(path: string): Promise<string[]> {
  const metadata = await stat(path);

  if (metadata.isDirectory) {
    return collectImagePathsFromDirectory(path);
  }

  if (metadata.isFile) {
    const fileName = await basename(path);
    if (isAllowedImageFile(fileName)) {
      return [path];
    }
  }

  return [];
}

export async function resolveImportPaths(paths: string[]): Promise<string[]> {
  const resolved = new Set<string>();

  for (const path of paths) {
    const imagePaths = await collectImagePathsFromEntry(path);
    imagePaths.forEach((imagePath) => resolved.add(imagePath));
  }

  return Array.from(resolved);
}

export async function importImagesToProject(
  projectId: string,
  sourcePaths: string[],
): Promise<ImportImageResult> {
  await ensureProjectImagesDir(projectId);

  const result: ImportImageResult = {
    imported: 0,
    skipped: 0,
    duplicateNames: [],
  };

  for (const sourcePath of sourcePaths) {
    const fileName = await basename(sourcePath);

    if (!(await exists(sourcePath))) {
      result.skipped += 1;
      continue;
    }

    const alreadyExists = await imageService.imageExistsInProject(
      projectId,
      fileName,
    );

    if (alreadyExists) {
      result.skipped += 1;
      result.duplicateNames.push(fileName);
      continue;
    }

    const destDir = await getProjectImagesDir(projectId);
    const destPath = await join(destDir, fileName);
    await copyFile(sourcePath, destPath);
    await imageService.createImageRecord(projectId, destPath, fileName);
    result.imported += 1;
  }

  return result;
}
