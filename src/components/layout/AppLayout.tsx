import { Layout } from "antd";
import { Sidebar } from "./Sidebar";
import { useAppStore } from "../../stores/appStore";
import { useProjectStore } from "../../stores/projectStore";
import { ProjectsPage } from "../../pages/ProjectsPage";
import { ProjectDetailPage } from "../../pages/ProjectDetailPage";
import { RequirementsPage } from "../../pages/RequirementsPage";
import { FlowLibraryPage } from "../../pages/FlowLibraryPage";
import { AssetsPage } from "../../pages/AssetsPage";
import { SettingsPage } from "../../pages/SettingsPage";

const { Header, Sider, Content } = Layout;

const pageMap = {
  projects: ProjectsPage,
  requirements: RequirementsPage,
  "flow-library": FlowLibraryPage,
  assets: AssetsPage,
  settings: SettingsPage,
} as const;

export function AppLayout() {
  const activeMenu = useAppStore((state) => state.activeMenu);
  const currentProjectId = useAppStore((state) => state.currentProjectId);
  const projects = useProjectStore((state) => state.projects);
  const PageComponent = pageMap[activeMenu];
  const currentProject = projects.find(
    (project) => project.id === currentProjectId,
  );

  const content =
    activeMenu === "projects" && currentProjectId ? (
      <ProjectDetailPage projectId={currentProjectId} />
    ) : (
      <PageComponent />
    );

  const pageTitle =
    activeMenu === "projects" && currentProject
      ? currentProject.name
      : getPageTitle(activeMenu);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider width={220} theme="light">
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            paddingInline: 24,
            fontSize: 18,
            fontWeight: 600,
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          FlowReview
        </div>
        <Sidebar />
      </Sider>
      <Layout>
        <Header
          style={{
            background: "#fff",
            paddingInline: 24,
            borderBottom: "1px solid #f0f0f0",
            fontSize: 16,
            fontWeight: 500,
          }}
        >
          {pageTitle}
        </Header>
        <Content style={{ margin: 24, background: "#fff", padding: 24 }}>
          {content}
        </Content>
      </Layout>
    </Layout>
  );
}

function getPageTitle(menu: keyof typeof pageMap): string {
  const titles: Record<keyof typeof pageMap, string> = {
    projects: "项目",
    requirements: "需求",
    "flow-library": "流程库",
    assets: "素材库",
    settings: "设置",
  };
  return titles[menu];
}
