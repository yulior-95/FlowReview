import { isTauri } from "@tauri-apps/api/core";
import { initDatabase } from "../database/init";
import { db } from "../database/client";
import { projects } from "../database/schema";
import { logError, logInfo } from "../utils/logger";
import type { InitFailure } from "./types";
import { toInitFailure } from "./types";

export async function bootstrapApp(): Promise<InitFailure | null> {
  logInfo("bootstrap", "开始应用初始化");

  if (!isTauri()) {
    const failure: InitFailure = {
      module: "environment",
      message:
        "当前不在 Tauri 桌面环境中运行。请使用 npm run tauri dev 启动，不要直接在浏览器中访问开发地址。",
    };
    logError("environment", failure.message);
    return failure;
  }

  try {
    logInfo("database", "初始化 SQLite 连接与迁移");
    const dbPath = await initDatabase();
    logInfo("database", `SQLite 初始化完成，数据库路径: ${dbPath}`);
  } catch (error) {
    const failure = toInitFailure(
      "database",
      error,
      "SQLite 数据库初始化失败",
    );
    logError("database", `模块 [${failure.module}] 初始化失败`, error);
    return failure;
  }

  try {
    logInfo("drizzle", "验证 Drizzle ORM 查询");
    await db.select().from(projects).limit(1);
    logInfo("drizzle", "Drizzle ORM 查询正常");
  } catch (error) {
    const failure = toInitFailure("drizzle", error, "Drizzle ORM 初始化失败");
    logError("drizzle", `模块 [${failure.module}] 初始化失败`, error);
    return failure;
  }

  logInfo("bootstrap", "基础模块初始化完成");
  return null;
}
