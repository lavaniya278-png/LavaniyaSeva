import React, { useEffect, useState, useRef, useCallback } from "react";
import api from "../../utils/api";

import {
  Button,
  Card,
  Tag,
  Input,
  Select,
  Modal,
  Form,
  message,
  Popconfirm,
  Empty,
  Slider,
  Pagination,
  Checkbox,
  Skeleton,
} from "antd";

import {
  Plus,
  Edit2,
  Trash2,
  Search,
  BedDouble,
  ImagePlus,
  X,
  Loader2,
  Hotel,
  ChevronDown,
} from "lucide-react";

const { TextArea } = Input;

const roomTypes = ["Single", "Double", "Deluxe", "Suite", "Family Room", "Dormitory"];
const amenityOptions = ["AC", "TV", "Free Wi-Fi", "Breakfast", "Parking", "Mini Fridge", "Balcony", "Heater", "Laundry"];
const sortOptions = [
  { label: "Price: Low → High", value: "price_asc" },
  { label: "Price: High → Low", value: "price_desc" },
  { label: "Available: High → Low", value: "available_desc" },
  { label: "Newest", value: "newest" },
];

export default function Rooms() {
  const [hotels, setHotels] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState(null);
  const [hotelsLoading, setHotelsLoading] = useState(true);

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const [selectedImages, setSelectedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const [filterType, setFilterType] = useState(null);
  const [filterAmenities, setFilterAmenities] = useState([]);
  const [filterPrice, setFilterPrice] = useState([200, 10000]);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState(null);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const [total, setTotal] = useState(0);

  const [submitting, setSubmitting] = useState(false);

  const [form] = Form.useForm();
  const searchTimer = useRef(null);
  const isFirstRender = useRef(true);

  // Fetch Hotels on mount
  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const res = await api.get("/hotels");
        const hotelList = res?.data?.data ?? [];
        setHotels(hotelList);
        if (hotelList.length > 0) {
          setSelectedHotelId(hotelList[0]._id);
        }
      } catch (err) {
        message.error("Failed to load hotels");
      } finally {
        setHotelsLoading(false);
      }
    };
    fetchHotels();
  }, []);

  // Fetch rooms function
  const fetchRooms = useCallback(async () => {
    if (!selectedHotelId) return;

    setLoading(true);
    try {
      const params = {
        hotelId: selectedHotelId,
        page,
        limit: pageSize,
        q: query || undefined,
        type: filterType || undefined,
        minPrice: filterPrice[0],
        maxPrice: filterPrice[1],
        amenities: filterAmenities.length > 0 ? filterAmenities.join(",") : undefined,
        onlyAvailable: onlyAvailable || undefined,
        sortBy: sortBy || undefined,
      };

      const res = await api.get("/rooms", { params });
      const data = res.data.data || [];
      setRooms(data);
      setTotal(res.data.total ?? data.length);
    } catch (err) {
      console.error("fetchRooms err:", err);
      message.error("Failed to load rooms");
    } finally {
      setLoading(false);
    }
  }, [selectedHotelId, page, query, filterType, filterPrice, filterAmenities, onlyAvailable, sortBy]);

  // Fetch rooms when hotel changes or filters change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (selectedHotelId) {
      fetchRooms();
    }
  }, [selectedHotelId, fetchRooms]);

  // Initial fetch when hotel is first selected
  useEffect(() => {
    if (selectedHotelId && isFirstRender.current === false) {
      fetchRooms();
    }
  }, [selectedHotelId]);

  // Debounced search
  useEffect(() => {
    if (!selectedHotelId) return;

    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    searchTimer.current = setTimeout(() => {
      setPage(1);
    }, 500);

    return () => {
      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }
    };
  }, [query]);

  // Image helpers
  const convertBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
    });

  const uploadImage = async (img) => {
    const res = await api.post("/rooms/upload-image", {
      file: img.base64,
      fileName: img.name,
    });
    return { url: res.data.url, fileId: res.data.fileId };
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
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
    setSelectedImages((p) => [...p, ...newImages]);
    e.target.value = "";
  };

  const removeSelectedImage = (id) =>
    setSelectedImages((p) => p.filter((x) => x.id !== id));

  const removeExistingImage = (fileId) =>
    setExistingImages((p) => p.filter((x) => x.fileId !== fileId));

  const openAddModal = () => {
    if (!selectedHotelId) {
      message.warning("Please select a hotel first");
      return;
    }
    setIsEdit(false);
    setSelectedRoom(null);
    setSelectedImages([]);
    setExistingImages([]);
    form.resetFields();
    setOpen(true);
  };

  const openEditModal = (room, e) => {
    e?.stopPropagation();
    setIsEdit(true);
    setSelectedRoom(room);
    form.setFieldsValue({
      roomType: room.roomType,
      price: room.price,
      capacity: room.capacity,
      totalRooms: room.totalRooms,
      availableRooms: room.availableRooms,
      amenities: room.amenities || [],
      description: room.description || "",
    });
    setExistingImages(room.images || []);
    setSelectedImages([]);
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setSelectedImages([]);
    setExistingImages([]);
    form.resetFields();
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      let uploadedImages = [];
      if (selectedImages.length > 0) {
        message.loading({ content: "Uploading images...", key: "upload" });
        uploadedImages = await Promise.all(selectedImages.map(uploadImage));
        message.success({ content: "Images uploaded", key: "upload" });
      }

      const allImages = [...existingImages, ...uploadedImages];

      const payload = {
        hotelId: selectedHotelId,
        roomType: values.roomType,
        price: Number(values.price),
        capacity: Number(values.capacity),
        totalRooms: Number(values.totalRooms),
        availableRooms: Number(values.availableRooms),
        amenities: values.amenities || [],
        description: values.description || "",
        images: allImages,
      };

      if (isEdit && selectedRoom) {
        await api.put(`/rooms/${selectedRoom._id}`, payload);
        message.success("Room updated successfully!");
      } else {
        await api.post("/rooms", payload);
        message.success("Room created successfully!");
      }

      closeModal();
      fetchRooms();
    } catch (err) {
      console.error("onSubmit err:", err);
      message.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (roomId, isActive) => {
    try {
      await api.put(`/rooms/toggle-status/${roomId}`);
      message.success(`Room set to ${isActive ? "Inactive" : "Active"}`);
      fetchRooms();
    } catch (err) {
      message.error("Status toggle failed");
    }
  };

  const handleDelete = async (roomId, e) => {
    e?.stopPropagation?.();
    try {
      await api.delete(`/rooms/${roomId}`);
      message.success("Room deleted successfully");
      fetchRooms();
    } catch (err) {
      message.error("Delete failed");
    }
  };

  const resetFilters = () => {
    setFilterType(null);
    setFilterAmenities([]);
    setFilterPrice([200, 10000]);
    setOnlyAvailable(false);
    setSortBy(null);
    setQuery("");
    setPage(1);
  };

  const handleHotelChange = (value) => {
    setSelectedHotelId(value);
    setRooms([]);
    setPage(1);
    setQuery("");
  };

  const selectedHotel = hotels.find((h) => h._id === selectedHotelId);

  if (hotelsLoading) {
    return (
      <div className="p-6">
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    );
  }

  if (hotels.length === 0) {
    return (
      <div className="p-6">
        <Empty
          image={<Hotel className="w-20 h-20 text-gray-300 mx-auto" />}
          description={
            <div className="text-center">
              <p className="text-gray-500 mb-2">No hotels found</p>
              <p className="text-sm text-gray-400">
                Please add a hotel first before managing rooms
              </p>
            </div>
          }
        >
          <Button
            type="primary"
            onClick={() => (window.location.href = "/hotel/hotels")}
          >
            Go to Hotels
          </Button>
        </Empty>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Hotel Selector */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 mb-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold mb-1">Manage Rooms</h2>
            <p className="text-indigo-100 text-sm">
              Select a hotel to view and manage its rooms
            </p>
          </div>

          <Select
            value={selectedHotelId}
            onChange={handleHotelChange}
            className="min-w-[250px]"
            size="large"
            placeholder="Select Hotel"
            suffixIcon={<ChevronDown className="w-4 h-4" />}
          >
            {hotels.map((hotel) => (
              <Select.Option key={hotel._id} value={hotel._id}>
                <div className="flex items-center gap-2">
                  <Hotel className="w-4 h-4" />
                  <span>{hotel.name}</span>
                  <Tag size="small" className="ml-auto">
                    {hotel.city}
                  </Tag>
                </div>
              </Select.Option>
            ))}
          </Select>
        </div>

        {selectedHotel && (
          <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-6 text-sm">
            <span>📍 {selectedHotel.city}</span>
            <span>⭐ {selectedHotel.rating || 0} Rating</span>
            <span>🏷️ {selectedHotel.category}</span>
          </div>
        )}
      </div>

      {/* Search & Add */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search rooms..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
          />
        </div>

        <Button
          icon={<Plus className="w-5 h-5" />}
          type="primary"
          size="large"
          onClick={openAddModal}
          className="bg-indigo-600 hover:bg-indigo-700 h-12 px-6 rounded-xl font-medium"
        >
          Add Room Type
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filters */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-fit">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-indigo-600" />
            Filters
          </h3>

          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700">Room Type</label>
              <Select
                allowClear
                placeholder="All types"
                className="w-full mt-2"
                value={filterType}
                onChange={(v) => {
                  setFilterType(v);
                  setPage(1);
                }}
                options={roomTypes.map((r) => ({ label: r, value: r }))}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Price Range</label>
              <div className="mt-3 px-2">
                <Slider
                  range
                  min={100}
                  max={20000}
                  step={100}
                  value={filterPrice}
                  onChange={(v) => setFilterPrice(v)}
                  onChangeComplete={() => setPage(1)}
                  tooltip={{ formatter: (v) => `₹${v}` }}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>₹{filterPrice[0]}</span>
                  <span>₹{filterPrice[1]}</span>
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Amenities</label>
              <div className="mt-2 grid grid-cols-1 gap-2">
                {amenityOptions.map((a) => (
                  <Checkbox
                    key={a}
                    checked={filterAmenities.includes(a)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFilterAmenities((prev) =>
                        checked ? [...prev, a] : prev.filter((x) => x !== a)
                      );
                      setPage(1);
                    }}
                  >
                    <span className="text-sm">{a}</span>
                  </Checkbox>
                ))}
              </div>
            </div>

            <Checkbox
              checked={onlyAvailable}
              onChange={(e) => {
                setOnlyAvailable(e.target.checked);
                setPage(1);
              }}
            >
              <span className="font-medium">Only available rooms</span>
            </Checkbox>

            <div>
              <label className="text-sm font-medium text-gray-700">Sort By</label>
              <Select
                allowClear
                placeholder="Default"
                className="w-full mt-2"
                value={sortBy}
                onChange={(v) => {
                  setSortBy(v);
                  setPage(1);
                }}
                options={sortOptions}
              />
            </div>

            <Button block onClick={resetFilters}>
              Reset Filters
            </Button>
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm">
                  <Skeleton.Image active className="!w-full !h-44" />
                  <div className="p-4">
                    <Skeleton active paragraph={{ rows: 2 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <Empty
              image={<BedDouble className="w-16 h-16 text-gray-300 mx-auto" />}
              description={
                <span className="text-gray-500">
                  {query || filterType ? "No rooms match your filters" : "No rooms added yet"}
                </span>
              }
            >
              <Button type="primary" onClick={openAddModal}>
                Add First Room
              </Button>
            </Empty>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {rooms.map((room) => (
                  <div
                    key={room._id}
                    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
                  >
                    <div className="relative h-44 bg-gray-100">
                      <img
                        src={room.images?.[0]?.url || "/room.jpg"}
                        alt={room.roomType}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <Tag color="purple" className="absolute top-3 left-3 rounded-full px-3 py-1">
                        {room.roomType}
                      </Tag>
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-semibold">
                        {room.availableRooms}/{room.totalRooms}
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-gray-800">{room.roomType}</h3>
                        <span className="text-xl font-bold text-indigo-600">₹{room.price}</span>
                      </div>

                      <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                        {room.description || "No description"}
                      </p>

                      <div className="flex flex-wrap gap-1 mb-4">
                        {room.amenities?.slice(0, 3).map((a, i) => (
                          <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                            {a}
                          </span>
                        ))}
                        {room.amenities?.length > 3 && (
                          <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">
                            +{room.amenities.length - 3}
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2 pt-3 border-t border-gray-100">
                        <Button
                          icon={<Edit2 className="w-4 h-4" />}
                          onClick={(e) => openEditModal(room, e)}
                          className="flex-1 h-10 rounded-lg"
                        >
                          Edit
                        </Button>
                        <Popconfirm
                          title={`Set room to ${room.isActive ? "Inactive" : "Active"}?`}
                          onConfirm={() => handleToggleStatus(room._id, room.isActive)}
                          okButtonProps={{ danger: !room.isActive }}
                        >
                          <Button
                            type={room.isActive ? "default" : "primary"}
                            danger={room.isActive}
                            className="h-10 w-10 rounded-lg"
                          >
                            {room.isActive ? "Active" : "Inactive"}
                          </Button>
                        </Popconfirm>
                        <Popconfirm
                          title="Delete Room?"
                          onConfirm={() => handleDelete(room._id)}
                          okButtonProps={{ danger: true }}
                        >
                          <Button
                            danger
                            type="primary"
                            icon={<Trash2 className="w-4 h-4" />}
                            className="h-10 w-10 rounded-lg"
                          />
                        </Popconfirm>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {total > pageSize && (
                <div className="mt-8 flex justify-center">
                  <Pagination
                    current={page}
                    pageSize={pageSize}
                    total={total}
                    onChange={(p) => setPage(p)}
                    showSizeChanger={false}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        open={open}
        onCancel={closeModal}
        footer={null}
        width={720}
        destroyOnHidden
        title={
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <BedDouble className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{isEdit ? "Edit Room" : "Add New Room"}</h3>
              <p className="text-sm text-gray-500 font-normal">{selectedHotel?.name}</p>
            </div>
          </div>
        }
      >
        <Form layout="vertical" form={form} onFinish={onSubmit} className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item name="roomType" label="Room Type" rules={[{ required: true }]}>
              <Select size="large" options={roomTypes.map((r) => ({ label: r, value: r }))} />
            </Form.Item>

            <Form.Item name="price" label="Price (₹/night)" rules={[{ required: true }]}>
              <Input size="large" type="number" placeholder="2500" />
            </Form.Item>

            <Form.Item name="capacity" label="Capacity" rules={[{ required: true }]}>
              <Input size="large" type="number" placeholder="2" />
            </Form.Item>

            <Form.Item name="totalRooms" label="Total Rooms" rules={[{ required: true }]}>
              <Input size="large" type="number" placeholder="10" />
            </Form.Item>

            <Form.Item name="availableRooms" label="Available" rules={[{ required: true }]}>
              <Input size="large" type="number" placeholder="8" />
            </Form.Item>
          </div>

          <Form.Item name="amenities" label="Amenities">
            <Select size="large" mode="multiple" options={amenityOptions.map((a) => ({ label: a, value: a }))} />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Describe the room..." />
          </Form.Item>

          {/* Images */}
          <Form.Item label="Room Images">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 bg-gray-50/50 hover:border-indigo-400 transition-colors">
              <label className="cursor-pointer block">
                <input type="file" multiple accept="image/*" onChange={handleFileSelect} className="hidden" />
                <div className="flex flex-col items-center py-4">
                  <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center mb-3">
                    <ImagePlus className="w-7 h-7 text-indigo-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">Click to select images</p>
                </div>
              </label>

              {(existingImages.length > 0 || selectedImages.length > 0) && (
                <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-5 gap-3">
                  {existingImages.map((img) => (
                    <div key={img.fileId} className="relative group aspect-square">
                      <img src={img.url} className="w-full h-full object-cover rounded-lg border-2 border-green-400" alt="" />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(img.fileId)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {selectedImages.map((img) => (
                    <div key={img.id} className="relative group aspect-square">
                      <img src={img.preview} className="w-full h-full object-cover rounded-lg border-2 border-indigo-400" alt="" />
                      <button
                        type="button"
                        onClick={() => removeSelectedImage(img.id)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Form.Item>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button onClick={closeModal} size="large">Cancel</Button>
            <Button type="primary" htmlType="submit" size="large" loading={submitting} className="bg-indigo-600">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : isEdit ? "Update Room" : "Create Room"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}