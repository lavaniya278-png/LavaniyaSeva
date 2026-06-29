import React, { useEffect, useState } from "react";
import api from "../../utils/api";

import {
  Button,
  Card,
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
  Spin,
} from "antd";

import {
  Edit2,
  Plus,
  Search,
  Trash2,
  ImagePlus,
  X,
  MapPin,
  Star,
  Hotel,
  Loader2,
} from "lucide-react";

const { TextArea } = Input;

const facilityOptions = [
  "Free Wi-Fi",
  "Parking",
  "Room Service",
  "Swimming Pool",
  "AC",
  "TV",
  "Restaurant",
  "Laundry",
  "Gym",
  "Spa",
];

const categoryOptions = [
  "Luxury 5 Star",
  "Luxury 4 Star",
  "Luxury 3 Star",
  "Luxury 2 Star",
  "Luxury 1 Star",
  "Normal",
];

const Hotels = () => {
  const [hotels, setHotels] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]); // Local preview images
  const [existingImages, setExistingImages] = useState([]); // Already uploaded images (for edit)
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [search, setSearch] = useState("");

  const [form] = Form.useForm();

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      const res = await api.get("/hotels");
      setHotels(res?.data?.data ?? []);
    } catch (err) {
      message.error("Failed to load hotels");
    } finally {
      setLoading(false);
    }
  };

  // Convert file to base64
  const convertBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
    });

  // Upload single image to server
  const uploadImageToServer = async (imageData) => {
    const res = await api.post("/hotels/upload-image", {
      file: imageData.base64,
      fileName: imageData.name,
    });
    return { url: res.data.url, fileId: res.data.fileId };
  };

  // Handle file selection (just preview, no upload yet)
  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newImages = await Promise.all(
      files.map(async (file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        base64: await convertBase64(file),
        preview: URL.createObjectURL(file),
        isNew: true,
      }))
    );

    setSelectedImages((prev) => [...prev, ...newImages]);
    e.target.value = ""; // Reset input
  };

  // Remove selected image (before upload)
  const removeSelectedImage = (id) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== id));
  };

  // Remove existing image (already uploaded)
  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const openAddModal = () => {
    setIsEdit(false);
    form.resetFields();
    setSelectedImages([]);
    setExistingImages([]);
    setOpen(true);
  };

  const openEditModal = (hotel) => {
    setIsEdit(true);
    setSelectedHotel(hotel);
    form.setFieldsValue(hotel);
    setSelectedImages([]);
    setExistingImages(hotel.images ?? []);
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setSelectedImages([]);
    setExistingImages([]);
    form.resetFields();
  };

  // Submit form - upload images only now
  const onSubmit = async (values) => {
    try {
      // Validate: at least one image required
      if (selectedImages.length === 0 && existingImages.length === 0) {
        message.error("Please select at least one image");
        return;
      }

      setSubmitting(true);

      // Upload new images to ImageKit
      let uploadedImages = [];
      if (selectedImages.length > 0) {
        message.loading({ content: "Uploading images...", key: "upload" });
        
        uploadedImages = await Promise.all(
          selectedImages.map((img) => uploadImageToServer(img))
        );
        
        message.success({ content: "Images uploaded!", key: "upload" });
      }

      // Combine existing + new images
      const allImages = [...existingImages, ...uploadedImages];

      const payload = {
        ...values,
        images: allImages,
        facilities: values.facilities ?? [],
      };

      if (isEdit) {
        await api.put(`/hotels/${selectedHotel._id}`, payload);
        message.success("Hotel updated successfully!");
      } else {
        await api.post("/hotels/create", payload);
        message.success("Hotel created successfully!");
      }

      closeModal();
      fetchHotels();
    } catch (error) {
      message.error(error?.response?.data?.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteHotel = async (id) => {
    try {
      await api.delete(`/hotels/${id}`);
      message.success("Hotel deleted successfully");
      fetchHotels();
    } catch {
      message.error("Delete failed");
    }
  };

  const filteredHotels = hotels.filter((hotel) =>
    hotel.name.toLowerCase().includes(search.toLowerCase())
  );

  const getImageUrl = (img) => (typeof img === "string" ? img : img?.url);

  const getCategoryColor = (category) => {
    const colors = {
      "Luxury 5 Star": "gold",
      "Luxury 4 Star": "purple",
      "Luxury 3 Star": "blue",
      "Luxury 2 Star": "cyan",
      "Luxury 1 Star": "green",
      "Normal": "default",
    };
    return colors[category] || "default";
  };

  return (
    <div className="p-2">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search hotels..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Button
          size="large"
          type="primary"
          icon={<Plus className="w-5 h-5" />}
          onClick={openAddModal}
          className="bg-indigo-600 hover:bg-indigo-700 h-12 px-6 rounded-xl font-medium flex items-center gap-2"
        >
          Add New Hotel
        </Button>
      </div>

      {/* HOTEL GRID */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <Skeleton.Image active className="!w-full !h-52" />
              <div className="p-4">
                <Skeleton active paragraph={{ rows: 2 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filteredHotels.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredHotels.map((hotel) => (
            <div
              key={hotel._id}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
            >
              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <img
                  src={getImageUrl(hotel.images?.[0]) || "/hotel-placeholder-image.jpg"}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  alt={hotel.name}
                />
                <div className="absolute top-3 left-3">
                  <Tag color={getCategoryColor(hotel.category)} className="rounded-full px-3 py-1 font-medium">
                    {hotel.category}
                  </Tag>
                </div>
                {hotel.rating > 0 && (
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm font-semibold">{hotel.rating}</span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-1">
                  {hotel.name}
                </h3>
                <p className="text-gray-500 text-sm flex items-center gap-1 mb-4">
                  <MapPin className="w-4 h-4" />
                  {hotel.city}, {hotel.location?.substring(0, 20)}...
                </p>

                {/* Facilities */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {hotel.facilities?.slice(0, 3).map((f, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      {f}
                    </span>
                  ))}
                  {hotel.facilities?.length > 3 && (
                    <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">
                      +{hotel.facilities.length - 3} more
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <Button
                    icon={<Edit2 className="w-4 h-4" />}
                    onClick={() => openEditModal(hotel)}
                    className="flex-1 h-10 rounded-lg flex items-center justify-center gap-2"
                  >
                    Edit
                  </Button>
                  <Popconfirm
                    title="Delete Hotel?"
                    description="This will permanently delete the hotel and all images"
                    onConfirm={() => handleDeleteHotel(hotel._id)}
                    okButtonProps={{ danger: true }}
                  >
                    <Button
                      danger
                      icon={<Trash2 className="w-4 h-4" />}
                      className="h-10 w-10 rounded-lg flex items-center justify-center"
                    />
                  </Popconfirm>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          image={<Hotel className="w-20 h-20 text-gray-300 mx-auto" />}
          description={
            <span className="text-gray-500">
              {search ? "No hotels match your search" : "No hotels added yet"}
            </span>
          }
        >
          <Button type="primary" onClick={openAddModal}>
            Add Your First Hotel
          </Button>
        </Empty>
      )}

      {/* MODAL */}
      <Modal
        open={open}
        onCancel={closeModal}
        footer={null}
        width={800}
        title={
          <div className="flex items-center gap-3 pb-2">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Hotel className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{isEdit ? "Edit Hotel" : "Add New Hotel"}</h3>
              <p className="text-sm text-gray-500 font-normal">
                {isEdit ? "Update hotel information" : "Fill in the details below"}
              </p>
            </div>
          </div>
        }
        className="rounded-2xl"
      >
        <Divider className="my-4" />

        <Form layout="vertical" form={form} onFinish={onSubmit} className="space-y-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="name"
              label={<span className="font-medium">Hotel Name</span>}
              rules={[{ required: true, message: "Hotel name is required" }]}
            >
              <Input size="large" placeholder="Enter hotel name" className="rounded-lg" />
            </Form.Item>

            <Form.Item
              name="category"
              label={<span className="font-medium">Category</span>}
              rules={[{ required: true, message: "Category is required" }]}
            >
              <Select
                size="large"
                placeholder="Select category"
                className="rounded-lg"
                options={categoryOptions.map((c) => ({ value: c, label: c }))}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item
              name="city"
              label={<span className="font-medium">City</span>}
              rules={[{ required: true, message: "City is required" }]}
            >
              <Input size="large" placeholder="Enter city" className="rounded-lg" />
            </Form.Item>

            <Form.Item
              name="rating"
              label={<span className="font-medium">Rating</span>}
            >
              <Select
                size="large"
                placeholder="Select rating"
                className="rounded-lg"
                options={[1, 2, 3, 4, 5].map((i) => ({ value: i, label: `${i} Star` }))}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="location"
            label={<span className="font-medium">Full Address</span>}
            rules={[{ required: true, message: "Location is required" }]}
          >
            <Input size="large" placeholder="Enter complete address" className="rounded-lg" />
          </Form.Item>

          <Form.Item
            name="facilities"
            label={<span className="font-medium">Facilities</span>}
            rules={[{ required: true, message: "Select at least one facility" }]}
          >
            <Select
              size="large"
              mode="multiple"
              placeholder="Select facilities"
              className="rounded-lg"
              options={facilityOptions.map((f) => ({ value: f, label: f }))}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label={<span className="font-medium">Description</span>}
            rules={[{ required: true, message: "Description is required" }]}
          >
            <TextArea
              rows={3}
              placeholder="Write about this hotel..."
              className="rounded-lg"
            />
          </Form.Item>

          {/* IMAGE UPLOAD SECTION */}
          <Form.Item label={<span className="font-medium">Hotel Images</span>}>
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 bg-gray-50/50 hover:border-indigo-400 transition-colors">
              {/* Upload Button */}
              <label className="cursor-pointer block">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="flex flex-col items-center justify-center py-4">
                  <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mb-3">
                    <ImagePlus className="w-7 h-7 text-indigo-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">Click to select images</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB each</p>
                </div>
              </label>

              {/* Image Previews */}
              {(existingImages.length > 0 || selectedImages.length > 0) && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm font-medium text-gray-600 mb-3">
                    Selected Images ({existingImages.length + selectedImages.length})
                  </p>
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
                    {/* Existing Images (already uploaded) */}
                    {existingImages.map((img, index) => (
                      <div key={`existing-${index}`} className="relative group aspect-square">
                        <img
                          src={getImageUrl(img)}
                          className="w-full h-full object-cover rounded-lg border-2 border-green-400"
                          alt={`Existing ${index + 1}`}
                        />
                        <div className="absolute -top-1 -left-1 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                          ✓
                        </div>
                        <button
                          type="button"
                          onClick={() => removeExistingImage(index)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    {/* New Images (to be uploaded) */}
                    {selectedImages.map((img) => (
                      <div key={img.id} className="relative group aspect-square">
                        <img
                          src={img.preview}
                          className="w-full h-full object-cover rounded-lg border-2 border-indigo-400"
                          alt={img.name}
                        />
                        <div className="absolute -top-1 -left-1 bg-indigo-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                          New
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSelectedImage(img.id)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              💡 Images will be uploaded only when you submit the form
            </p>
          </Form.Item>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button onClick={closeModal} size="large" className="rounded-lg px-6">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={submitting}
              className="bg-indigo-600 hover:bg-indigo-700 rounded-lg px-8"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {selectedImages.length > 0 ? "Uploading..." : "Saving..."}
                </span>
              ) : isEdit ? (
                "Update Hotel"
              ) : (
                "Create Hotel"
              )}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Hotels;