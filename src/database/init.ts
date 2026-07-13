import { getDatabaseFilePath, getSqliteDb } from "./client";
import { logInfo } from "../utils/logger";

export async function initDatabase(): Promise<string> {
  await getSqliteDb();
  const dbPath = await getDatabaseFilePath();
  logInfo("database", `数据库文件已就绪: ${dbPath}`);
  return dbPath;
}
