import {
  AlignRight,
  Bell,
  LayoutDashboard,
  LogOut,
  Settings2,
  Users,
  Car,
  MapPin,
  ListChecks,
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

  // Detect Mobile View
  useEffect(() => {
    const updateSize = () => setMobile(window.innerWidth <= 768);
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Sidebar for Ride Booking Admin Panel
  const sidebarMenu = [
    { label: "Dashboard", path: "/vehicle/dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: "Vehicles", path: "/vehicle/vehicles", icon: <Users className="w-5 h-5" /> },
    { label: "Ride Bookings", path: "/vehicle/bookings", icon: <Car className="w-5 h-5" /> },
    // { label: "Locations", path: "/ride/locations", icon: <MapPin className="w-5 h-5" /> },
    // { label: "Ride Status", path: "/ride/status", icon: <ListChecks className="w-5 h-5" /> },
  ];

  const activePage = sidebarMenu.find((item) => item.path === pathname);

  const toggleSidebar = () => setCollapsed(!collapsed);

  // PROFILE CONTROLS
  const handleProfileOpen = () => {
    form.setFieldsValue(user);
    setFileList(
      user?.avatar
        ? [
            {
              uid: "-1",
              name: "avatar.png",
              status: "done",
              url: user.avatar,
            },
          ]
        : []
    );
    setProfileModal(true);
  };

  const handleProfileUpdate = async (values) => {
    try {
      const res = await api.put("/auth/update-profile", values);
      setUser(res.data.user);
      message.success("Profile Updated Successfully");
      setProfileModal(false);
    } catch (error) {
      message.error(error.response?.data?.message || "Update failed");
    }
  };

  // PROFILE DROPDOWN MENU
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
      { key: "settings", label: "Settings", icon: <Settings2 size={14} /> },
      { type: "divider" },
      {
        key: "logout",
        label: <span className="text-red-500 font-semibold">Logout</span>,
        icon: <LogOut size={14} className="text-red-500" />,
      },
    ],
  };

  return (
    <div className="bg-[#F8F7F4] min-h-screen flex">
      {/* Mobile Backdrop */}
      {mobile && !collapsed && (
        <div
          className="fixed inset-0 bg-black/40 z-20"
          onClick={() => setCollapsed(true)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 z-30 bg-white h-full border-r border-gray-200 shadow-sm flex flex-col justify-between transition-all duration-300
        ${collapsed ? "w-0 overflow-hidden" : "w-64"} ${mobile ? "absolute" : ""}`}
      >
        {/* Logo */}
        <div className="p-5 border-b border-gray-200 flex items-center gap-2">
          <div className="rounded-full bg-linear-to-r from-green-500 to-blue-500 w-10 h-10 flex items-center justify-center">
            <Car className="w-5 h-5 text-white" />
          </div>
          {!collapsed && <h1 className="font-bold text-xl text-black">Ride Panel</h1>}
        </div>

        {/* MENU */}
        <div className="flex flex-col gap-1 p-4 flex-1">
          {sidebarMenu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => mobile && setCollapsed(true)}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg cursor-pointer text-sm font-medium transition-all
                ${isActive ? "bg-indigo-600 text-white" : "text-gray-700 hover:bg-gray-100"}`
              }
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </div>

        {/* LOGOUT BUTTON */}
        <div className="p-5">
          <button
            className="flex items-center justify-center gap-2 p-3 rounded-lg w-full bg-red-500 text-white font-medium"
            onClick={logout}
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="w-full transition-all" style={{ marginLeft: collapsed ? 0 : 256 }}>
        {/* NAVBAR */}
        <nav className="bg-white shadow-sm sticky top-0 left-0 px-6 py-4 w-full z-10 flex justify-between items-center">
          <button
            className="hover:bg-gray-200 p-2 rounded-lg bg-gray-100"
            onClick={toggleSidebar}
          >
            <AlignRight className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-6">
            <Badge count={3} size="small">
              <Bell className="w-5 h-5 text-gray-600 cursor-pointer" />
            </Badge>

            <Dropdown menu={accountMenu} trigger={["click"]}>
              <Avatar
                src={user?.avatar || "/Avatar.avif"}
                size="large"
                className="cursor-pointer"
              />
            </Dropdown>
          </div>
        </nav>

        {/* PAGE CONTENT */}
        <div className="px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{activePage?.label}</h1>
          <Outlet />
        </div>
      </main>

      {/* PROFILE MODAL */}
      <Modal
        open={profileModal}
        title="Update Profile"
        onCancel={() => setProfileModal(false)}
        onOk={() => form.submit()}
        okText="Update"
      >
        <Form form={form} layout="vertical" onFinish={handleProfileUpdate}>
          <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
            <Input placeholder="Enter your full name" />
          </Form.Item>

          <Form.Item name="email" label="Email">
            <Input disabled />
          </Form.Item>

          <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
            <Input placeholder="Enter your phone number" />
          </Form.Item>

          <Form.Item name="avatar" hidden>
            <Input />
          </Form.Item>

          <Form.Item label="Profile Image">
            <Upload
              listType="picture-card"
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList }) => {
                setFileList(fileList);

                const file = fileList[0]?.originFileObj;
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => form.setFieldsValue({ avatar: reader.result });
                  reader.readAsDataURL(file);
                } else {
                  form.setFieldsValue({ avatar: "" });
                }
              }}
            >
              <UploadOutlined /> Upload
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Layout;
