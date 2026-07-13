import { ArrowLeftOutlined, ImportOutlined } from "@ant-design/icons";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { convertFileSrc } from "@tauri-apps/api/core";
import {
  Button,
  Col,
  Empty,
  Row,
  Space,
  Spin,
  Typography,
  message,
} from "antd";
import { useCallback, useEffect, useState } from "react";
import { useAppStore } from "../stores/appStore";
import { useImageStore } from "../stores/imageStore";
import { useProjectStore } from "../stores/projectStore";
import { IMAGE_FILE_FILTER } from "../utils/imageFile";

interface ProjectDetailPageProps {
  projectId: string;
}

export function ProjectDetailPage({ projectId }: ProjectDetailPageProps) {
  const setCurrentProjectId = useAppStore((state) => state.setCurrentProjectId);
  const projects = useProjectStore((state) => state.projects);
  const images = useImageStore((state) => state.images);
  const loading = useImageStore((state) => state.loading);
  const importing = useImageStore((state) => state.importing);
  const fetchImages = useImageStore((state) => state.fetchImages);
  const importImages = useImageStore((state) => state.importImages);
  const [dragOver, setDragOver] = useState(false);

  const project = projects.find((item) => item.id === projectId);

  useEffect(() => {
    fetchImages(projectId);
  }, [fetchImages, projectId]);

  const showImportResult = useCallback(
    (result: Awaited<ReturnType<typeof importImages>>) => {
      if (result.imported > 0) {
        message.success(`成功导入 ${result.imported} 张图片`);
      }

      if (result.duplicateNames.length > 0) {
        message.warning("该图片已存在。");
      }

      if (result.imported === 0 && result.duplicateNames.length === 0) {
        message.info("未找到可导入的图片");
      }
    },
    [],
  );

  const handleImport = useCallback(
    async (paths: string[]) => {
      if (paths.length === 0) {
        return;
      }

      try {
        const result = await importImages(projectId, paths);
        showImportResult(result);
      } catch {
        message.error("导入失败");
      }
    },
    [importImages, projectId, showImportResult],
  );

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function setupDragDrop() {
      const webview = getCurrentWebviewWindow();
      unlisten = await webview.onDragDropEvent(async (event) => {
        if (event.payload.type === "over" || event.payload.type === "enter") {
          setDragOver(true);
          return;
        }

        if (event.payload.type === "leave") {
          setDragOver(false);
          return;
        }

        if (event.payload.type === "drop") {
          setDragOver(false);
          await handleImport(event.payload.paths);
        }
      });
    }

    setupDragDrop();

    return () => {
      unlisten?.();
    };
  }, [handleImport]);

  const handleSelectImages = async () => {
    try {
      const selected = await open({
        multiple: true,
        filters: [IMAGE_FILE_FILTER],
      });

      if (!selected) {
        return;
      }

      const paths = Array.isArray(selected) ? selected : [selected];
      await handleImport(paths);
    } catch {
      message.error("选择图片失败");
    }
  };

  return (
    <div>
      <Space style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => setCurrentProjectId(null)}
        >
          返回
        </Button>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {project?.name ?? "项目详情"}
        </Typography.Title>
      </Space>

      <Button
        type="primary"
        icon={<ImportOutlined />}
        loading={importing}
        onClick={handleSelectImages}
      >
        导入图片
      </Button>

      <div
        style={{
          marginBottom: 24,
          padding: 24,
          border: `1px dashed ${dragOver ? "#1677ff" : "#d9d9d9"}`,
          borderRadius: 8,
          background: dragOver ? "#f0f7ff" : "#fafafa",
          textAlign: "center",
          color: "#8c8c8c",
        }}
      >
        将图片或文件夹拖拽到此处导入
      </div>

      <Spin spinning={loading || importing}>
        {images.length === 0 ? (
          <Empty description="暂无图片，点击「导入图片」开始" />
        ) : (
          <Row gutter={[16, 16]}>
            {images.map((image) => (
              <Col key={image.id} xs={12} sm={8} md={6} lg={4}>
                <div
                  style={{
                    border: "1px solid #f0f0f0",
                    borderRadius: 8,
                    overflow: "hidden",
                    background: "#fff",
                  }}
                >
                  <div
                    style={{
                      aspectRatio: "1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#fafafa",
                    }}
                  >
                    <img
                      src={convertFileSrc(image.imagePath)}
                      alt={image.fileName}
                      style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        objectFit: "contain",
                      }}
                    />
                  </div>
                  <Typography.Text
                    ellipsis
                    style={{
                      display: "block",
                      padding: "8px 12px",
                      fontSize: 12,
                    }}
                  >
                    {image.fileName}
                  </Typography.Text>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </div>
  );
}
