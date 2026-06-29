import React, { useEffect, useState } from "react";
import useSWR, { mutate } from "swr";
import api from "../../utils/api";
import { fetcher } from "../../utils/fetcher";

import {
  Button,
  Modal,
  Form,
  Input,
  Switch,
  message,
  Empty,
  Skeleton,
  Popconfirm,
  Select,
} from "antd";

import {
  Plus,
  Trash2,
  Edit2,
  Store,
  Image as ImageIcon,
  X,
} from "lucide-react";

/* ================================================= */

const Menu = () => {
  const [restaurantId, setRestaurantId] = useState(null);
  const [categoryId, setCategoryId] = useState(null);

  const [openCategory, setOpenCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [openItem, setOpenItem] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [itemImage, setItemImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [categoryForm] = Form.useForm();
  const [itemForm] = Form.useForm();

  /* ================= IMAGE HELPERS ================= */

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });

  const uploadItemImage = async (file) => {
    const base64 = await toBase64(file);

    const res = await api.post("/menu/items/upload-image", {
      file: base64,
      fileName: file.name,
    });

    return {
      url: res.data.url,
      fileId: res.data.fileId,
    };
  };

  /* ================= RESTAURANTS ================= */

  const { data: restaurantRes, isLoading: restaurantLoading } = useSWR(
    "/restaurants",
    fetcher
  );

  const restaurants = restaurantRes?.data || [];

  useEffect(() => {
    if (restaurants.length && !restaurantId) {
      setRestaurantId(restaurants[0]._id);
    }
  }, [restaurants, restaurantId]);

  /* ================= CATEGORIES ================= */

  const { data: categoryRes, isLoading: categoryLoading } = useSWR(
    restaurantId ? `/menu/categories?restaurantId=${restaurantId}` : null,
    fetcher
  );

  const categories = categoryRes?.data || [];

  /* ================= ITEMS ================= */

  const { data: itemRes, isLoading: itemLoading } = useSWR(
    restaurantId && categoryId
      ? `/menu/items?restaurantId=${restaurantId}&categoryId=${categoryId}`
      : null,
    fetcher
  );

  const items = itemRes?.data || [];

  /* ================= CATEGORY ================= */

  const saveCategory = async (values) => {
    try {
      if (editingCategory) {
        await api.put(`/menu/categories/${editingCategory._id}`, {
          name: values.name,
        });
        message.success("Category updated");
      } else {
        await api.post("/menu/categories", {
          restaurantId,
          name: values.name,
        });
        message.success("Category created");
      }

      setOpenCategory(false);
      setEditingCategory(null);
      categoryForm.resetFields();
      mutate(`/menu/categories?restaurantId=${restaurantId}`);
    } catch (err) {
      message.error(err?.response?.data?.message || "Failed");
    }
  };


  const deleteCategory = async (id) => {
    await api.delete(`/menu/categories/${id}`);
    if (categoryId === id) setCategoryId(null);
    mutate(`/menu/categories?restaurantId=${restaurantId}`);
  };

  /* ================= ITEM ================= */

  const saveItem = async (values) => {
    try {
      setSubmitting(true);

      let imageData = editingItem?.image || null;

      // 🔥 Upload image ONLY on submit (Hotel style)
      if (itemImage) {
        message.loading({ content: "Uploading image...", key: "img" });
        imageData = await uploadItemImage(itemImage);
        message.success({ content: "Image uploaded", key: "img" });
      }

      const payload = {
        ...values,
        restaurantId,
        categoryId,
        image: imageData,
      };

      if (editingItem) {
        await api.put(`/menu/items/${editingItem._id}`, payload);
        message.success("Item updated");
      } else {
        await api.post("/menu/items", payload);
        message.success("Item created");
      }

      setOpenItem(false);
      setEditingItem(null);
      setItemImage(null);
      itemForm.resetFields();

      mutate(`/menu/items?restaurantId=${restaurantId}&categoryId=${categoryId}`);
    } catch (err) {
      message.error(err?.response?.data?.message || "Save failed");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteItem = async (id) => {
    await api.delete(`/menu/items/${id}`);
    message.success("Item deleted");
    mutate(`/menu/items?restaurantId=${restaurantId}&categoryId=${categoryId}`);
  };

  /* ================= GUARD ================= */

  if (restaurantLoading) return <Skeleton active />;

  if (!restaurants.length) {
    return (
      <Empty
        description="No restaurant found"
        image={<Store className="w-14 h-14 text-gray-300 mx-auto" />}
      />
    );
  }

  /* ================= UI ================= */

  return (
    <div className="p-4 space-y-4">

      {/* RESTAURANT SELECT */}
      <div className="bg-white p-4 rounded-xl shadow flex gap-3 items-center">
        <Store className="text-indigo-600" />
        <Select
          value={restaurantId}
          onChange={(v) => {
            setRestaurantId(v);
            setCategoryId(null);
          }}
          size="large"
          className="w-full sm:w-96"
        >
          {restaurants.map((r) => (
            <Select.Option key={r._id} value={r._id}>
              {r.name} – {r.city}
            </Select.Option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* ================= CATEGORIES ================= */}
        <div className="lg:col-span-3 bg-white p-4 rounded-xl shadow">
          <div className="flex justify-between mb-3">
            <h3 className="font-bold">Categories</h3>
            <Button icon={<Plus />} size="small" onClick={() => setOpenCategory(true)} />
          </div>

          {categoryLoading ? (
            <Skeleton active />
          ) : categories.length ? (
            categories.map((cat) => (
              <div
                key={cat._id}
                onClick={() => setCategoryId(cat._id)}
                className={`p-2 rounded-lg cursor-pointer flex justify-between ${categoryId === cat._id ? "bg-indigo-100" : "hover:bg-gray-100"
                  }`}
              >
                <span>{cat.name}</span>

                <div className="flex gap-2">
                  <Edit2
                    size={14}
                    className="text-indigo-500 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingCategory(cat);
                      categoryForm.setFieldsValue({ name: cat.name });
                      setOpenCategory(true);
                    }}
                  />

                  <Popconfirm
                    title="Delete category?"
                    onConfirm={() => deleteCategory(cat._id)}
                  >
                    <Trash2 size={14} className="text-red-500 cursor-pointer" />
                  </Popconfirm>
                </div>

              </div>
            ))
          ) : (
            <Empty description="No categories" />
          )}
        </div>

        {/* ================= ITEMS ================= */}
        <div className="lg:col-span-9 bg-white p-4 rounded-xl shadow">
          <div className="flex justify-between mb-4">
            <h3 className="font-bold">Menu Items</h3>
            <Button
              type="primary"
              icon={<Plus />}
              disabled={!categoryId}
              onClick={() => setOpenItem(true)}
            >
              Add Item
            </Button>
          </div>

          {!categoryId ? (
            <Empty description="Select a category" />
          ) : itemLoading ? (
            <Skeleton active />
          ) : items.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <div key={item._id} className="border rounded-xl p-4">
                  {item.image?.url && (
                    <img
                      src={item.image.url}
                      className="w-full h-40 object-cover rounded-lg mb-2"
                    />
                  )}

                  <h4 className="font-semibold">{item.name}</h4>
                  <p className="text-sm text-gray-500">{item.description || "—"}</p>
                  <p className="font-bold mt-2">₹{item.price}</p>

                  <div className="flex gap-2 mt-3">
                    <Button
                      size="small"
                      icon={<Edit2 />}
                      onClick={() => {
                        setEditingItem(item);
                        itemForm.setFieldsValue(item);
                        setItemImage(null);
                        setOpenItem(true);
                      }}
                    />

                    <Popconfirm
                      title="Delete menu item?"
                      description="This will permanently delete the item and its image."
                      okButtonProps={{ danger: true }}
                      onConfirm={() => deleteItem(item._id)}
                    >
                      <Button danger size="small" icon={<Trash2 />} />
                    </Popconfirm>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty description="No items" />
          )}
        </div>
      </div>

      {/* ================= CATEGORY MODAL ================= */}
      <Modal open={openCategory} footer={null} onCancel={() => setOpenCategory(false)}>
        <Form form={categoryForm} onFinish={saveCategory} layout="vertical">
          <Form.Item
            name="name"
            rules={[{ required: true, message: "Category name required" }]}
          >
            <Input className="mt-7!" placeholder="Category name" />
          </Form.Item>

          <Button type="primary" htmlType="submit" block>
            Save Category
          </Button>
        </Form>
      </Modal>

      {/* ================= ITEM MODAL ================= */}
      <Modal
        open={openItem}
        footer={null}
        onCancel={() => {
          setOpenItem(false);
          setEditingItem(null);
          setItemImage(null);
          itemForm.resetFields();
        }}
      >
        <Form form={itemForm} onFinish={saveItem} layout="vertical">
          <Form.Item name="name" label="Item Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="price" label="Price" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>

          <Form.Item name="isVeg" valuePropName="checked">
            <Switch /> Veg
          </Form.Item>

          {/* IMAGE */}
          <Form.Item label="Item Image">
            <label className="border-2 border-dashed rounded-xl p-4 block text-center cursor-pointer">
              <ImageIcon className="mx-auto mb-2" />
              Upload Image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setItemImage(e.target.files[0])}
              />
            </label>

            {(itemImage || editingItem?.image) && (
              <div className="mt-3 relative w-24">
                <img
                  src={
                    itemImage
                      ? URL.createObjectURL(itemImage)
                      : editingItem?.image?.url
                  }
                  className="w-24 h-24 object-cover rounded-lg"
                />
                <X
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full cursor-pointer"
                  onClick={() => setItemImage(null)}
                />
              </div>
            )}
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={submitting} block>
            Save Item
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default Menu;
