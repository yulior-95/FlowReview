import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  Button,
  Empty,
  Input,
  List,
  Modal,
  Popconfirm,
  Space,
  Typography,
  message,
} from "antd";
import { useState } from "react";
import type { Project } from "../models/project";
import { useProjectStore } from "../stores/projectStore";
import { useAppStore } from "../stores/appStore";

type ModalMode = "create" | "edit";

export function ProjectsPage() {
  const projects = useProjectStore((state) => state.projects);
  const loading = useProjectStore((state) => state.loading);
  const createProject = useProjectStore((state) => state.createProject);
  const updateProject = useProjectStore((state) => state.updateProject);
  const deleteProject = useProjectStore((state) => state.deleteProject);
  const setCurrentProjectId = useAppStore((state) => state.setCurrentProjectId);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectName, setProjectName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingProject(null);
    setProjectName("");
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setModalMode("edit");
    setEditingProject(project);
    setProjectName(project.name);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProject(null);
    setProjectName("");
  };

  const handleSubmit = async () => {
    const trimmed = projectName.trim();
    if (!trimmed) {
      message.warning("请输入项目名称");
      return;
    }

    setSubmitting(true);
    try {
      if (modalMode === "create") {
        await createProject(trimmed);
        message.success("项目已创建");
      } else if (editingProject) {
        await updateProject(editingProject.id, trimmed);
        message.success("项目已更新");
      }
      closeModal();
    } catch {
      message.error(modalMode === "create" ? "创建失败" : "更新失败");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (project: Project) => {
    try {
      await deleteProject(project.id);
      message.success("项目已删除");
    } catch {
      message.error("删除失败");
    }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <Space
        style={{
          width: "100%",
          justifyContent: "space-between",
          marginBottom: 24,
        }}
      >
        <Typography.Title level={4} style={{ margin: 0 }}>
          我的项目
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
          新建项目
        </Button>
      </Space>

      {projects.length === 0 && !loading ? (
        <Empty description="暂无项目，点击「新建项目」开始" />
      ) : (
        <List
          loading={loading}
          dataSource={projects}
          split={false}
          renderItem={(project) => (
            <List.Item
              style={{
                padding: "12px 16px",
                marginBottom: 4,
                borderRadius: 6,
                border: "1px solid #f0f0f0",
                background: "#fafafa",
              }}
              actions={[
                <Button
                  key="edit"
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => openEditModal(project)}
                >
                  重命名
                </Button>,
                <Popconfirm
                  key="delete"
                  title="删除项目"
                  description={`确定删除「${project.name}」吗？此操作不可恢复。`}
                  okText="删除"
                  cancelText="取消"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => handleDelete(project)}
                >
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                  >
                    删除
                  </Button>
                </Popconfirm>,
              ]}
            >
              <Typography.Text
                style={{ fontSize: 15, cursor: "pointer" }}
                onClick={() => setCurrentProjectId(project.id)}
              >
                {project.name}
              </Typography.Text>
            </List.Item>
          )}
        />
      )}

      <Modal
        title={modalMode === "create" ? "新建项目" : "重命名项目"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleSubmit}
        confirmLoading={submitting}
        okText={modalMode === "create" ? "创建" : "保存"}
        cancelText="取消"
        destroyOnClose
      >
        <Input
          placeholder="请输入项目名称"
          value={projectName}
          onChange={(event) => setProjectName(event.target.value)}
          onPressEnter={handleSubmit}
          maxLength={100}
          autoFocus
        />
      </Modal>
    </div>
  );
}
