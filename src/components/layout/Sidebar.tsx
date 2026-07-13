import {
  AppstoreOutlined,
  FolderOutlined,
  SettingOutlined,
  SwapOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { Menu } from "antd";
import type { MenuProps } from "antd";
import { useAppStore } from "../../stores/appStore";
import type { MenuKey } from "../../types";

const menuItems: MenuProps["items"] = [
  {
    key: "projects",
    icon: <FolderOutlined />,
    label: "项目",
  },
  {
    key: "requirements",
    icon: <UnorderedListOutlined />,
    label: "需求",
  },
  {
    key: "flow-library",
    icon: <SwapOutlined />,
    label: "流程库",
  },
  {
    key: "assets",
    icon: <AppstoreOutlined />,
    label: "素材库",
  },
  {
    key: "settings",
    icon: <SettingOutlined />,
    label: "设置",
  },
];

export function Sidebar() {
  const activeMenu = useAppStore((state) => state.activeMenu);
  const setActiveMenu = useAppStore((state) => state.setActiveMenu);

  return (
    <Menu
      mode="inline"
      selectedKeys={[activeMenu]}
      items={menuItems}
      onClick={({ key }) => setActiveMenu(key as MenuKey)}
      style={{ height: "100%", borderInlineEnd: 0 }}
    />
  );
}
