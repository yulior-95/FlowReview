import { Alert, Spin, Typography } from "antd";
import { AppLayout } from "./components/layout/AppLayout";
import { useAppInit } from "./hooks/useAppInit";

const MODULE_LABELS = {
  environment: "运行环境",
  database: "SQLite 数据库",
  drizzle: "Drizzle ORM",
  projects: "项目数据",
} as const;

function App() {
  const { ready, failure } = useAppInit();

  if (failure) {
    return (
      <div style={{ padding: 48, maxWidth: 720 }}>
        <Alert
          type="error"
          message="FlowReview 初始化失败"
          description={
            <div>
              <Typography.Paragraph style={{ marginBottom: 8 }}>
                失败模块：{MODULE_LABELS[failure.module]}（{failure.module}）
              </Typography.Paragraph>
              <Typography.Paragraph style={{ marginBottom: 8 }}>
                错误信息：{failure.message}
              </Typography.Paragraph>
              {failure.stack ? (
                <Typography.Paragraph
                  style={{ marginBottom: 0, whiteSpace: "pre-wrap" }}
                  code
                >
                  {failure.stack}
                </Typography.Paragraph>
              ) : null}
              <Typography.Paragraph type="secondary" style={{ marginTop: 12 }}>
                完整错误与堆栈已输出到开发者工具 Console，请按 F12 查看。
              </Typography.Paragraph>
            </div>
          }
          showIcon
        />
      </div>
    );
  }

  if (!ready) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Spin size="large" tip="正在初始化..." />
      </div>
    );
  }

  return <AppLayout />;
}

export default App;
