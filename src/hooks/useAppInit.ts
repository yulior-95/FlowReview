import { useEffect } from "react";
import { bootstrapApp } from "../bootstrap/appBootstrap";
import { useAppStore } from "../stores/appStore";
import { useProjectStore } from "../stores/projectStore";
import { logError } from "../utils/logger";

export function useAppInit() {
  const dbReady = useAppStore((state) => state.dbReady);
  const initFailure = useAppStore((state) => state.initFailure);
  const setDbReady = useAppStore((state) => state.setDbReady);
  const setInitFailure = useAppStore((state) => state.setInitFailure);
  const fetchProjects = useProjectStore((state) => state.fetchProjects);

  useEffect(() => {
    let cancelled = false;

    async function runBootstrap() {
      const failure = await bootstrapApp();
      if (cancelled) {
        return;
      }

      if (failure) {
        logError(
          "bootstrap",
          `应用初始化失败，失败模块: ${failure.module}`,
          failure,
        );
        setInitFailure(failure);
        return;
      }

      try {
        await fetchProjects();
      } catch (error) {
        if (cancelled) {
          return;
        }
        const message =
          error instanceof Error ? error.message : "项目数据加载失败";
        const stack = error instanceof Error ? error.stack : undefined;
        const projectFailure = {
          module: "projects" as const,
          message,
          stack,
        };
        logError(
          "projects",
          `应用初始化失败，失败模块: ${projectFailure.module}`,
          error,
        );
        setInitFailure(projectFailure);
        return;
      }

      if (cancelled) {
        return;
      }

      setDbReady(true);
    }

    runBootstrap();

    return () => {
      cancelled = true;
    };
  }, [fetchProjects, setDbReady, setInitFailure]);

  return {
    ready: dbReady,
    failure: initFailure,
  };
}
