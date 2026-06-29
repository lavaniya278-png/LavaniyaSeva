import {
  AlignRight,
  Bell,
  LayoutDashboard,
  LogOut,
  Settings2,
  Utensils,
  Store,
  QrCode,
  ClipboardList,
  Users,
} from "lucide-react";

import React, { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { Avatar, Dropdown, Badge, Modal, Form, Input, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

const Layout = () => {
  const [collapsed, setCollapsed] = useState(() => window.innerWidth <= 768);
  const [mobile, setMobile] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const { pathname } = useLocation();
  const [form] = Form.useForm();
  const { user, logout, setUser } = useAuth();
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    const updateSize = () => setMobile(window.innerWidth <= 768);
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  /* ================= SIDEBAR MENU ================= */
  const sidebarMenu = [
    { label: "Dashboard", path: "/restaurant/dashboard", icon: <LayoutDashboard /> },
    { label: "Restaurants", path: "/restaurant/restaurants", icon: <Store /> },
    { label: "Menu", path: "/restaurant/menu", icon: <Utensils /> },
    { label: "Orders", path: "/restaurant/orders", icon: <ClipboardList /> },

  ];

  const activePage = sidebarMenu.find((item) => item.path === pathname);
  const toggleSidebar = () => setCollapsed(!collapsed);

  /* ================= PROFILE ================= */
  const handleProfileOpen = () => {
    form.setFieldsValue(user);
    setProfileModal(true);
  };

  // const handleProfileUpdate = async (values) => {
  //   try {
  //     const res = await api.put("/auth/update-profile", values);
  //     setUser(res.data.user);
  //     message.success("Profile Updated");
  //     setProfileModal(false);
  //   } catch (err) {
  //     message.error("Update failed");
  //   }
  // };

  const accountMenu = {
    onClick: (e) => {
      if (e.key === "profile") handleProfileOpen();
      if (e.key === "logout") logout();
    },
    items: [
      {
        key: "profile",
        label: (
          <div className="flex flex-col">
            <span className="font-semibold">{user?.fullName}</span>
            <span className="text-xs text-gray-500">{user?.email}</span>
          </div>
        ),
      },
      { type: "divider" },
      { key: "logout", label: "Logout", icon: <LogOut size={14} /> },
    ],
  };

  return (
    <div className="bg-[#F8F7F4] min-h-screen flex">
      {mobile && !collapsed && (
        <div className="fixed inset-0 bg-black/40 z-20" onClick={() => setCollapsed(true)} />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 z-30 bg-white h-full border-r shadow-sm flex flex-col transition-all
        ${collapsed ? "w-0 overflow-hidden" : "w-64"} ${mobile ? "absolute" : ""}`}
      >
        <div className="p-5 border-b flex items-center gap-2">
          <div className="rounded-full bg-gradient-to-r from-orange-500 to-red-500 w-10 h-10 flex items-center justify-center">
            <Utensils className="w-5 h-5 text-white" />
          </div>
          {!collapsed && <h1 className="font-bold text-xl">Restaurant Panel</h1>}
        </div>

        <div className="flex flex-col gap-1 p-4 flex-1">
          {sidebarMenu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg text-sm font-medium
                ${isActive ? "bg-orange-500 text-white" : "hover:bg-gray-100"}`
              }
            >
              {item.icon}
              {!collapsed && item.label}
            </NavLink>
          ))}
        </div>

        <div className="p-4">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-red-500 text-white"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="w-full" style={{ marginLeft: collapsed ? 0 : 256 }}>
        <nav className="bg-white   shadow-sm px-6 py-4 flex justify-between items-center">
          <button onClick={toggleSidebar} className="p-2 bg-[#F8F7F4] hover:bg-white hover:text-orange-500 hover:border-orange-500 hover:border hover:transiton cursor-pointer hover:duration-300 rounded-lg">
            <AlignRight />
          </button>

          <div className="flex items-center gap-6">
            {/* <Badge count={5}>
              <Bell className="cursor-pointer" />
            </Badge> */}

            <Dropdown menu={accountMenu}>
              <Avatar src={user?.avatar || "/Avatar.avif"} />
            </Dropdown>
          </div>
        </nav>

        <div className="px-8 py-6">
          <h1 className="text-2xl font-bold mb-4">{activePage?.label}</h1>
          <Outlet />
        </div>
      </main>

      {/* PROFILE MODAL */}
      <Modal open={profileModal} onCancel={() => setProfileModal(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" >
          <Form.Item name="fullName" label="Full Name" required>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email">
            <Input disabled />
          </Form.Item>
          <Form.Item name="avatar" hidden>
            <Input />
          </Form.Item>
          <Upload
            listType="picture-card"
            fileList={fileList}
            beforeUpload={() => false}
            onChange={({ fileList }) => setFileList(fileList)}
          >
            <UploadOutlined /> Upload
          </Upload>
        </Form>
      </Modal>
    </div>
  );
};

export default Layout;
