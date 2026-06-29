import React, { useState, useEffect } from "react";
import {
    Table,
    Button,
    Modal,
    Form,
    Input,
    Select,
    Switch,
    Tag,
    Space,
    Popconfirm,
    message,
    Upload
} from "antd";

import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    CarOutlined
} from "@ant-design/icons";

import useSWR from "swr";
import { fetcher } from "../../utils/fetcher";
import api from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";


const { Option } = Select;

const Vehicles = () => {
    const { data, error, isLoading, mutate } = useSWR("/ride/vehicles", fetcher);

    const [form] = Form.useForm();
    const [modalOpen, setModalOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [fileList, setFileList] = useState([]);
    const { user } = useAuth();


    const vehicles = data?.vehicles || [];

    /** 🔥 Create modal */
    const openCreateModal = () => {
        setEditingVehicle(null);
        setFileList([]);
        form.resetFields();
        form.setFieldsValue({
            type: "Bike",
            fuelType: "Petrol",
            isActive: true,
            removeImage: false
        });
        setModalOpen(true);
    };

    /** 🔥 Edit modal */
    const openEditModal = (record) => {
        setEditingVehicle(record);

        if (record.image_url) {
            setFileList([
                {
                    uid: "-1",
                    name: "vehicle.jpg",
                    status: "done",
                    url: `${record.image_url}?tr=f-auto,q-auto`

                }
            ]);
        } else {
            setFileList([]);
        }

        form.setFieldsValue({
            ...record,
            imageBase64: "",
            removeImage: false
        });

        setModalOpen(true);
    };

    /** 🔥 Create / Update */
    const handleSubmit = async (values) => {
        try {
            if (editingVehicle) {
                await api.put(`/ride/vehicles/${editingVehicle._id}`, values);
                message.success("Vehicle updated successfully");
            } else {
                await api.post("/ride/vehicles", {
                    ...values,
                    owner: user._id,  // 👈 REQUIRED
                });
                message.success("Vehicle added successfully");
            }

            setModalOpen(false);
            setEditingVehicle(null);
            mutate();
        } catch (err) {
            message.error(err?.response?.data?.message || "Something went wrong");
        }
    };

    /** 🔥 Delete */
    const handleDelete = async (id) => {
        try {
            await api.delete(`/ride/vehicles/${id}`);
            message.success("Vehicle deleted");
            mutate();
        } catch (err) {
            message.error(err?.response?.data?.message || "Failed to delete");
        }
    };

    /** 🔥 AntD Table Columns */
    const columns = [
        {
            title: "Image",
            dataIndex: "image_url",
            key: "image_url",
            render: (url) =>
                url ? (
                    <img
                        src={`${url}?tr=w-80,h-80,fo-auto,q-auto`}
                        alt="vehicle"
                        className="w-12 h-12 object-cover rounded"
                    />
                ) : (
                    "-"
                ),
        },

        {
            title: "Type",
            dataIndex: "type",
            key: "type",
            render: (type) => <span className="font-medium">{type}</span>
        },
        {
            title: "Model",
            dataIndex: "model",
            key: "model",
            render: (text) => text || "-"
        },
        {
            title: "Number",
            dataIndex: "number",
            key: "number"
        },
        {
            title: "Fuel",
            dataIndex: "fuelType",
            key: "fuelType"
        },
        {
            title: "Color",
            dataIndex: "color",
            key: "color",
            render: (text) => text || "-"
        },
        {
            title: "Status",
            dataIndex: "isActive",
            key: "isActive",
            render: (isActive) =>
                isActive ? (
                    <Tag color="green">Active</Tag>
                ) : (
                    <Tag color="red">Inactive</Tag>
                )
        },
        {
            title: "Actions",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button
                        icon={<EditOutlined />}
                        size="small"
                        onClick={() => openEditModal(record)}
                    >
                        Edit
                    </Button>
                    <Popconfirm
                        title="Delete vehicle?"
                        okText="Yes"
                        cancelText="No"
                        onConfirm={() => handleDelete(record._id)}
                    >
                        <Button danger icon={<DeleteOutlined />} size="small">
                            Delete
                        </Button>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    if (error) return <div className="text-red-500">Failed to load vehicles</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm p-5">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <CarOutlined /> Vehicles
                    </h2>
                    <p className="text-xs text-gray-500">
                        Manage your registered vehicles for ride bookings.
                    </p>
                </div>

                <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
                    Add Vehicle
                </Button>
            </div>

            {/* TABLE */}
            <Table
                rowKey="_id"
                dataSource={vehicles}
                columns={columns}
                loading={isLoading}
                pagination={{ pageSize: 10 }}
            />

            {/* MODAL */}
            <Modal
                title={editingVehicle ? "Edit Vehicle" : "Add Vehicle"}
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={() => form.submit()}
                okText={editingVehicle ? "Update" : "Create"}
            >
                <Form form={form} layout="vertical" onFinish={handleSubmit}>


                    <Form.Item
                        name="type"
                        label="Vehicle Type"
                        rules={[{ required: true, message: "Please select vehicle type" }]}
                    >
                        <Select placeholder="Select type">
                            <Option value="Bike">Bike</Option>
                            <Option value="Auto">Auto</Option>
                            <Option value="Car">Car</Option>
                            <Option value="Taxi">Taxi</Option>
                            <Option value="Other">Other</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item name="model" label="Model">
                        <Input placeholder="e.g. Splendor, Alto, Activa" />
                    </Form.Item>

                    <Form.Item
                        name="number"
                        label="Vehicle Number"
                        rules={[{ required: true, message: "Please enter vehicle number" }]}
                    >
                        <Input placeholder="e.g. RJ34 XX 1234" />
                    </Form.Item>

                    <Form.Item name="color" label="Color">
                        <Input placeholder="e.g. White, Black" />
                    </Form.Item>

                    <Form.Item name="fuelType" label="Fuel Type">
                        <Select>
                            <Option value="Petrol">Petrol</Option>
                            <Option value="Diesel">Diesel</Option>
                            <Option value="CNG">CNG</Option>
                            <Option value="EV">EV</Option>
                            <Option value="Other">Other</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item name="isActive" label="Active" valuePropName="checked">
                        <Switch />
                    </Form.Item>
                    {/* REQUIRED Hidden fields */}
                    <Form.Item name="imageBase64" hidden>
                        <Input />
                    </Form.Item>

                    <Form.Item name="removeImage" hidden>
                        <Input />
                    </Form.Item>

                    {/* IMAGE UPLOAD */}
                    <Form.Item label="Vehicle Image">
                        <Upload
                            listType="picture-card"
                            fileList={fileList}
                            beforeUpload={() => false}
                            onChange={({ fileList }) => {
                                setFileList(fileList);

                                const file = fileList[0]?.originFileObj;

                                if (file) {
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                        const base64 = reader.result.split(",")[1];  // ✔ FIX
                                        form.setFieldsValue({
                                            imageBase64: base64,
                                            removeImage: false
                                        });
                                    };
                                    reader.readAsDataURL(file);
                                } else {
                                    form.setFieldsValue({
                                        imageBase64: "",
                                        removeImage: true
                                    });
                                }
                            }}

                        >
                            {fileList.length === 0 && (
                                <div>
                                    <PlusOutlined />
                                    <div style={{ marginTop: 8 }}>Upload</div>
                                </div>
                            )}
                        </Upload>
                    </Form.Item>

                </Form>
            </Modal>
        </div>
    );
};

export default Vehicles;
