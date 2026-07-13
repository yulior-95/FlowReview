import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const images = sqliteTable(
  "images",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    imagePath: text("image_path").notNull(),
    fileName: text("file_name").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    uniqueIndex("idx_images_project_file_name").on(
      table.projectId,
      table.fileName,
    ),
  ],
);
