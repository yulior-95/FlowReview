CREATE TABLE IF NOT EXISTS `images` (
  `id` text PRIMARY KEY NOT NULL,
  `project_id` text NOT NULL,
  `image_path` text NOT NULL,
  `file_name` text NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`)
);

CREATE INDEX IF NOT EXISTS `idx_images_project_id` ON `images` (`project_id`);
CREATE UNIQUE INDEX IF NOT EXISTS `idx_images_project_file_name` ON `images` (`project_id`, `file_name`);
