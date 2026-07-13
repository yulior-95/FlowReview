export type LogLevel = "info" | "warn" | "error";

function formatPrefix(module: string, level: LogLevel): string {
  return `[FlowReview][${level.toUpperCase()}][${module}]`;
}

export function logInfo(module: string, message: string, detail?: unknown): void {
  if (detail !== undefined) {
    console.info(formatPrefix(module, "info"), message, detail);
    return;
  }
  console.info(formatPrefix(module, "info"), message);
}

export function logWarn(module: string, message: string, detail?: unknown): void {
  if (detail !== undefined) {
    console.warn(formatPrefix(module, "warn"), message, detail);
    return;
  }
  console.warn(formatPrefix(module, "warn"), message);
}

export function logError(
  module: string,
  message: string,
  error?: unknown,
): void {
  console.error(formatPrefix(module, "error"), message);

  if (error instanceof Error) {
    console.error(formatPrefix(module, "error"), "message:", error.message);
    if (error.stack) {
      console.error(formatPrefix(module, "error"), "stack:", error.stack);
    }
    if ("cause" in error && error.cause) {
      console.error(formatPrefix(module, "error"), "cause:", error.cause);
    }
    return;
  }

  if (error !== undefined) {
    console.error(formatPrefix(module, "error"), "detail:", error);
  }
}

export function setupGlobalErrorLogging(): void {
  window.addEventListener("error", (event) => {
    logError("global", "未捕获的运行时错误", event.error ?? event.message);
  });

  window.addEventListener("unhandledrejection", (event) => {
    logError("global", "未处理的 Promise 拒绝", event.reason);
  });

  logInfo("global", "全局错误日志已启用");
}
