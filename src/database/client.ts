import Database from "@tauri-apps/plugin-sql";
import { appConfigDir, join } from "@tauri-apps/api/path";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import * as schema from "./schema";
import { isSelectQuery } from "../utils/isSelectQuery";

export const DB_CONNECTION_STRING = "sqlite:flowreview.db";

let sqliteDb: Database | null = null;

export async function getDatabaseFilePath(): Promise<string> {
  const configDir = await appConfigDir();
  return join(configDir, "flowreview.db");
}

export async function getSqliteDb(): Promise<Database> {
  if (!sqliteDb) {
    sqliteDb = await Database.load(DB_CONNECTION_STRING);
  }
  return sqliteDb;
}

export const db = drizzle<typeof schema>(
  async (sql, params, method) => {
    const sqlite = await getSqliteDb();

    if (isSelectQuery(sql)) {
      const rows = (await sqlite.select(sql, params)) as Record<
        string,
        unknown
      >[];
      const values = rows.map((row) => Object.values(row));
      const results = method === "all" ? values : values[0];
      return { rows: results ?? [] };
    }

    await sqlite.execute(sql, params);
    return { rows: [] };
  },
  { schema, logger: import.meta.env.DEV },
);
