import { and, desc, eq } from "drizzle-orm";
import { db } from "../database/client";
import { images } from "../database/schema";
import type { ProjectImage } from "../models/image";

export async function listImagesByProject(
  projectId: string,
): Promise<ProjectImage[]> {
  return db
    .select()
    .from(images)
    .where(eq(images.projectId, projectId))
    .orderBy(desc(images.createdAt));
}

export async function imageExistsInProject(
  projectId: string,
  fileName: string,
): Promise<boolean> {
  const rows = await db
    .select({ id: images.id })
    .from(images)
    .where(
      and(eq(images.projectId, projectId), eq(images.fileName, fileName)),
    )
    .limit(1);

  return rows.length > 0;
}

export async function createImageRecord(
  projectId: string,
  imagePath: string,
  fileName: string,
): Promise<ProjectImage> {
  const image: ProjectImage = {
    id: crypto.randomUUID(),
    projectId,
    imagePath,
    fileName,
    createdAt: new Date(),
  };

  await db.insert(images).values(image);
  return image;
}
