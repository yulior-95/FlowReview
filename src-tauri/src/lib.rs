use tauri_plugin_sql::{Migration, MigrationKind};

const DB_CONNECTION_STRING: &str = "sqlite:flowreview.db";

fn db_migrations() -> Vec<Migration> {
    vec![
        Migration {
            version: 1,
            description: "create_projects_table",
            sql: include_str!("../../src/database/migrations/0000_init.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "create_images_table",
            sql: "CREATE TABLE IF NOT EXISTS `images` (
  `id` text PRIMARY KEY NOT NULL,
  `project_id` text NOT NULL,
  `image_path` text NOT NULL,
  `file_name` text NOT NULL,
  `created_at` integer NOT NULL,
  FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`)
)",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "create_images_project_id_index",
            sql: "CREATE INDEX IF NOT EXISTS `idx_images_project_id` ON `images` (`project_id`)",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "create_images_project_file_name_unique_index",
            sql: "CREATE UNIQUE INDEX IF NOT EXISTS `idx_images_project_file_name` ON `images` (`project_id`, `file_name`)",
            kind: MigrationKind::Up,
        },
    ]
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations(DB_CONNECTION_STRING, db_migrations())
                .build(),
        )
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
