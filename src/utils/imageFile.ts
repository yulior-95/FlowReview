const ALLOWED_IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp"]);

export function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex === -1) {
    return "";
  }
  return fileName.slice(dotIndex + 1).toLowerCase();
}

export function isAllowedImageFile(fileName: string): boolean {
  return ALLOWED_IMAGE_EXTENSIONS.has(getFileExtension(fileName));
}

export const IMAGE_FILE_FILTER = {
  name: "图片",
  extensions: ["png", "jpg", "jpeg", "webp"],
};
