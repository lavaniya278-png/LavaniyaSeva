import React, { useState, useEffect } from "react";
import useSWR from "swr";
import api from "../../utils/api";
import { getSocket } from "../../sockets"
import { fetcher } from "../../utils/fetcher";
import {
  Table,
  Tag,
  Select,
  message,
  Drawer,
  Button,
  Skeleton,
  Empty,
} from "antd";

const { Option } = Select;

const statusColor = {
  placed: "blue",
  preparing: "orange",
  ready: "green",
  served: "green",
  cancelled: "red",
};

const Orders = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);

  /* ================= FETCH RESTAURANTS ================= */
  const { data: restaurantRes, isLoading: restaurantLoading, mutate: mutateRestaurants } = useSWR(
    "/restaurants",
    fetcher
  );

  const restaurants = restaurantRes?.data || [];

  /* ================= AUTO SELECT ================= */
  useEffect(() => {
    if (restaurants.length && !selectedRestaurantId) {
      setSelectedRestaurantId(restaurants[0]._id);
    }
  }, [restaurants, selectedRestaurantId]);

  /* ================= FETCH ORDERS ================= */
  const { data, isLoading, mutate } = useSWR(
    selectedRestaurantId
      ? `/orders/restaurant-orders?restaurantId=${selectedRestaurantId}`
      : null,
    fetcher
  );

  const orders = data?.data || [];

  /* ================= SOCKET ================= */
 useEffect(() => {
  if (!selectedRestaurantId) return;

  const socket = getSocket();

  socket.connect();
  socket.emit("join-restaurant", selectedRestaurantId);                                                                                 

  const newOrderHandler = (order) => {
    message.success("🆕 New Order");
    mutate((prev) => ({
      ...prev,
      data: [order, ...(prev?.data || [])],
    }), false);
  };

  socket.on("new-order", newOrderHandler);

  return () => {
    socket.off("new-order", newOrderHandler);
  };

}, [selectedRestaurantId, mutate]);

  /* ================= UPDATE STATUS ================= */
  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus: status });
      message.success("Order status updated");
      mutate();
    } catch {
      message.error("Failed to update status");
    }
  };

  /* ================= TABLE COLUMNS ================= */
  const columns = [
    {
      title: "Order",
      dataIndex: "_id",
      render: (id) => (
        <span className="font-mono text-xs">#{id.slice(-6)}</span>
      ),
    },
    {
      title: "Customer",
      dataIndex: "customerName",
      ellipsis: true,
    },
    {
      title: "Table",
      dataIndex: "tableNo",
      width: 80,
    },
    {
      title: "Total",
      dataIndex: "totalAmount",
      render: (amt) => <b>₹{amt}</b>,
    },
    {
      title: "Status",
      dataIndex: "orderStatus",
      render: (status, record) => (
        <Select
          size="small"
          value={status}
          disabled={["served", "cancelled"].includes(status)} // 🔥 UX
          onChange={(v) => updateStatus(record._id, v)}
          className="min-w-[120px]"
        >
          <Option value="placed">Placed</Option>
          <Option value="preparing">Preparing</Option>
          <Option value="ready">Ready</Option>
          <Option value="served">Served</Option>
          <Option value="cancelled">Cancelled</Option>
        </Select>
      ),
    },
    {
      title: "Action",
      fixed: "right",
      render: (_, record) => (
        <Button type="link" onClick={() => setSelectedOrder(record)}>
          View
        </Button>
      ),
    },
  ];

  /* ================= UI ================= */
  if (restaurantLoading || isLoading) return <Skeleton active />;

  return (
    <div className="p-4 space-y-4">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <h2 className="text-xl md:text-2xl font-bold">
          🍽 Restaurant Orders
        </h2>

        <Select
          placeholder="Select Restaurant"
          value={selectedRestaurantId}
          onChange={(val) => setSelectedRestaurantId(val)}
          className="w-full md:w-64"
        >
          {restaurants.map((r) => (
            <Option key={r._id} value={r._id}>
              {r.name}
            </Option>
          ))}
        </Select>
      </div>

      {/* EMPTY STATE */}
      {!orders.length ? (
        <Empty description="No orders found" />
      ) : (
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="_id"
          pagination={{ pageSize: 8 }}
          scroll={{ x: 800 }} // 🔥 responsive table
        />
      )}

      {/* ORDER DETAILS DRAWER */}
      <Drawer
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title="Order Details"
        width={420}
      >
        {selectedOrder && (
          <div className="space-y-3">
            <p><b>Customer:</b> {selectedOrder.customerName}</p>
            <p><b>Table:</b> {selectedOrder.tableNo}</p>

            <Tag color={statusColor[selectedOrder.orderStatus]}>
              {selectedOrder.orderStatus.toUpperCase()}
            </Tag>

            <div className="border-t pt-3">
              <h4 className="font-semibold mb-2">Items</h4>
              <ul className="space-y-1">
                {selectedOrder.items?.map((item, i) => (
                  <li
                    key={i}
                    className="flex justify-between text-sm"
                  >
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <span>₹{item.price * item.qty}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t pt-3 font-semibold">
              Total: ₹{selectedOrder.totalAmount}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default Orders;
