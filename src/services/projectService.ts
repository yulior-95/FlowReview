import { desc, eq } from "drizzle-orm";
import { db } from "../database/client";
import { projects } from "../database/schema";
import type { Project } from "../models/project";

export async function listProjects(): Promise<Project[]> {
  const rows = await db.select().from(projects).orderBy(desc(projects.updatedAt));
  return rows;
}

export async function createProject(name: string): Promise<Project> {
  const now = new Date();
  const project: Project = {
    id: crypto.randomUUID(),
    name: name.trim(),
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(projects).values(project);
  return project;
}

export async function updateProject(id: string, name: string): Promise<void> {
  await db
    .update(projects)
    .set({ name: name.trim(), updatedAt: new Date() })
    .where(eq(projects.id, id));
}

export async function deleteProject(id: string): Promise<void> {
  await db.delete(projects).where(eq(projects.id, id));
}
