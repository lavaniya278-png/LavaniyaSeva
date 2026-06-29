import React, { useEffect, useState, useCallback } from "react";
import api from "../../utils/api";

import {
  Button,
  Form,
  Input,
  Modal,
  Divider,
  message,
  Select,
  Popconfirm,
  Skeleton,
  Tag,
  Empty,
  Switch,
  Spin,
} from "antd";

import {
  Edit2,
  Plus,
  Search,
  Trash2,
  MapPin,
  Utensils,
  Loader2,
  X,
  ImagePlus,
} from "lucide-react";

const { TextArea } = Input;

/* ================= OPTIONS ================= */

const typeOptions = [
  "Restaurant",
  "Dhaba",
  "Cafe",
  "Bakery",
  "Food Stall",
  "Cloud Kitchen",
];

const serviceOptions = [
  "Dine In",
  "Take Away",
  "Home Delivery",
  "Pure Veg",
  "Non Veg",
  "AC Seating",
];

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [search, setSearch] = useState("");

  const [form] = Form.useForm();

  /* ================= FETCH ================= */

  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/restaurants");
      setRestaurants(res?.data?.data ?? []);
    } catch {
      message.error("Failed to load restaurants");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  /* ================= IMAGE HELPERS ================= */

  const convertBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });

  const uploadImageToServer = async (img) => {
    const res = await api.post("/restaurants/upload-image", {
      file: img.base64,
      fileName: img.name,
    });
    return { url: res.data.url, fileId: res.data.fileId };
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    const newImages = await Promise.all(
      files.map(async (file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        base64: await convertBase64(file),
        preview: URL.createObjectURL(file),
      }))
    );
    setSelectedImages((prev) => [...prev, ...newImages]);
    e.target.value = "";
  };

  const removeSelectedImage = (id) =>
    setSelectedImages((prev) => prev.filter((i) => i.id !== id));

  const removeExistingImage = (index) =>
    setExistingImages((prev) => prev.filter((_, i) => i !== index));

  /* ================= MODAL ================= */

  const openAddModal = () => {
    setIsEdit(false);
    form.resetFields();
    setSelectedImages([]);
    setExistingImages([]);
    setOpen(true);
  };

  const openEditModal = (restaurant) => {
    setIsEdit(true);
    setSelectedRestaurant(restaurant);
    form.setFieldsValue(restaurant);
    setExistingImages(restaurant.images ?? []);
    setSelectedImages([]);
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    form.resetFields();
    setSelectedImages([]);
    setExistingImages([]);
  };

  /* ================= SUBMIT ================= */

  const onSubmit = async (values) => {
    try {
      if (!existingImages.length && !selectedImages.length) {
        return message.error("At least one image is required");
      }

      setSubmitting(true);

      const uploadedImages = await Promise.all(
        selectedImages.map(uploadImageToServer)
      );

      const payload = {
        ...values,
        images: [...existingImages, ...uploadedImages],
      };

      if (isEdit) {
        await api.put(`/restaurants/${selectedRestaurant._id}`, payload);
        message.success("Restaurant updated successfully");
      } else {
        await api.post("/restaurants/create", payload);
        message.success("Restaurant created successfully");
      }

      closeModal();
      fetchRestaurants();
    } catch (err) {
      message.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/restaurants/${id}`);
    message.success("Restaurant deleted");
    fetchRestaurants();
  };

  const filtered = restaurants.filter((r) =>
    r.name?.toLowerCase().includes(search.toLowerCase())
  );

  const getImage = (img) => (typeof img === "string" ? img : img?.url);

  /* ================= UI ================= */

  return (
    <div className="relative">
      {/* HEADER */}
      <div className="flex justify-between gap-4 mb-6">
        <div className="relative w-80">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            className="w-full pl-10 py-3 border rounded-xl"
            placeholder="Search restaurants..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Button
          type="primary"
          icon={<Plus />}
          onClick={openAddModal}
          className="h-12 px-6"
        >
          Add Restaurant
        </Button>
      </div>

      {/* GRID */}
      {loading ? (
        <Spin size="large" className="block mx-auto my-16" />
      ) : filtered.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((r) => (
            <div key={r._id} className="bg-white rounded-2xl shadow">
              <img
                src={getImage(r.images?.[0])}
                className="h-48 w-full object-cover rounded-t-2xl"
              />

              <div className="p-4">
                <div className="flex justify-between items-center">
                  <Tag color="orange">{r.type}</Tag>
                  <Switch checked={r.isOpen} disabled />
                </div>

                <h3 className="font-bold text-lg mt-2">{r.name}</h3>

                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="w-4 h-4" /> {r.city}
                </p>

                <div className="flex gap-2 mt-3">
                  <Button
                    onClick={() => openEditModal(r)}
                    icon={<Edit2 />}
                  />
                  <Popconfirm
                    title="Delete restaurant?"
                    onConfirm={() => handleDelete(r._id)}
                  >
                    <Button danger icon={<Trash2 />} />
                  </Popconfirm>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          description="No restaurants added yet"
          image={<Utensils className="w-16 h-16 text-gray-300 mx-auto" />}
        >
          <Button type="primary" onClick={openAddModal}>
            Add Your First Restaurant
          </Button>
        </Empty>
      )}

      {/* MODAL */}
      <Modal open={open} footer={null} onCancel={closeModal} width={750}>
        <Divider />
        <Form layout="vertical" form={form} onFinish={onSubmit}>
          <Form.Item name="name" label="Restaurant Name" rules={[{required:true}]}>
            <Input size="large" />
          </Form.Item>

          <Form.Item name="type" label="Restaurant Type" rules={[{required:true}]}>
            <Select options={typeOptions.map((t) => ({ value: t }))} />
          </Form.Item>

          <Form.Item name="city" label="City" rules={[{required:true}]}>
            <Input />
          </Form.Item>

          <Form.Item name="address" label="Full Address" rules={[{required:true}]}>
            <Input />
          </Form.Item>

          <Form.Item name="services" label="Services">
            <Select
              mode="multiple"
              options={serviceOptions.map((s) => ({ value: s }))}
            />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} />
          </Form.Item>

          {/* IMAGE UPLOAD */}
          <Form.Item label="Images">
            <label className="border-2 border-dashed rounded-xl p-6 block cursor-pointer text-center">
              <ImagePlus className="mx-auto mb-2" />
              Click to upload images
              <input
                type="file"
                multiple
                accept="image/*"
                hidden
                onChange={handleFileSelect}
              />
            </label>

            {/* PREVIEW */}
            <div className="flex gap-3 mt-4 flex-wrap">
              {existingImages.map((img, i) => (
                <div key={i} className="relative">
                  <img src={getImage(img)} className="w-20 h-20 rounded-lg object-cover" />
                  <X
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full cursor-pointer"
                    onClick={() => removeExistingImage(i)}
                  />
                </div>
              ))}
              {selectedImages.map((img) => (
                <div key={img.id} className="relative">
                  <img src={img.preview} className="w-20 h-20 rounded-lg object-cover" />
                  <X
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full cursor-pointer"
                    onClick={() => removeSelectedImage(img.id)}
                  />
                </div>
              ))}
            </div>
          </Form.Item>

          <div className="flex justify-end gap-3">
            <Button onClick={closeModal}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              icon={submitting && <Loader2 className="animate-spin" />}
            >
              {isEdit ? "Update" : "Create"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Restaurants;
