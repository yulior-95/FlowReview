export type InitModule =
  | "environment"
  | "database"
  | "drizzle"
  | "projects";

export interface InitFailure {
  module: InitModule;
  message: string;
  stack?: string;
}

export function toInitFailure(
  module: InitModule,
  error: unknown,
  fallbackMessage: string,
): InitFailure {
  if (error instanceof Error) {
    return {
      module,
      message: error.message || fallbackMessage,
      stack: error.stack,
    };
  }

  return {
    module,
    message: fallbackMessage,
  };
}
