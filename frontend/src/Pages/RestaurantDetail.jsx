import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import useSWR from "swr";
import { fetcher } from "../utils/fetcher";
import api from "../utils/api";
import { loadRazorpay } from "../utils/loadRazorpay";

import {
  Skeleton,
  Empty,
  Tag,
  Drawer,
  Input,
  InputNumber,
  Button,
  message,
} from "antd";

import {
  MapPin,
  Star,
  Leaf,
  Flame,
  Search,
  ShoppingBag,
  Plus,
  Minus,
} from "lucide-react";

import { useNavigate } from "react-router-dom";




const RestaurantDetail = () => {
  const { restaurantId } = useParams();

  /* ================= STATE ================= */
  const [activeCategory, setActiveCategory] = useState(null);
  const [searchItem, setSearchItem] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [tableNo, setTableNo] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [instructions, setInstructions] = useState("");

  const [cart, setCart] = useState([]);
  const [paying, setPaying] = useState(false);

  const navigate = useNavigate();

  /* ================= DATA ================= */
  const { data: restaurantRes, isLoading } = useSWR(
    restaurantId ? `/restaurants/public/${restaurantId}` : null,
    fetcher
  );
  const restaurant = restaurantRes?.data;

  const { data: categoryRes } = useSWR(
    restaurantId ? `/menu/public/categories?restaurantId=${restaurantId}` : null,
    fetcher
  );
  const categories = categoryRes?.data || [];

  const { data: itemsRes, isLoading: itemsLoading } = useSWR(
    restaurantId && activeCategory
      ? `/menu/public/items?restaurantId=${restaurantId}&categoryId=${activeCategory}`
      : null,
    fetcher
  );
  const items = itemsRes?.data || [];

  useEffect(() => {
    if (categories.length && !activeCategory) {
      setActiveCategory(categories[0]._id);
    }
  }, [categories, activeCategory]);

  /* ================= CART ================= */
  const addItem = (item) => {
    setDrawerOpen(true);
    setCart((prev) => {
      const exist = prev.find((i) => i._id === item._id);
      if (exist) {
        return prev.map((i) =>
          i._id === item._id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, type) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i._id === id
            ? { ...i, qty: type === "inc" ? i.qty + 1 : i.qty - 1 }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const totalAmount = cart.reduce(
    (sum, i) => sum + i.price * i.qty,
    0
  );

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchItem.toLowerCase())
  );

  /* ================= PAYMENT ================= */
  const handlePayment = async () => {
    if (!tableNo) return message.error("Enter table number");
    if (!customerName.trim()) return message.error("Enter your name");
    if (!cart.length) return message.error("Cart is empty");

    try {
      setPaying(true);

      // Load Razorpay SDK
      const loaded = await loadRazorpay();
      if (!loaded) {
        message.error("Razorpay SDK failed to load");
        return;
      }

      // Create order from backend
      const res = await api.post("/orders/create-order", {
        amount: totalAmount * 100,
        restaurantId,
        tableNo,
        customerName,
        instructions,
        items: cart,
      });

      const { orderId, key } = res.data;

      const options = {
        key,
        amount: totalAmount * 100,
        currency: "INR",
        name: restaurant.name,
        description: "Online Food Order",
        order_id: orderId,
        theme: { color: "#F97316" },
        handler: async (response) => {
          try {
            const verifyRes = await api.post("/orders/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              dbOrderId: res.data.dbOrderId,
            });

            if (verifyRes.data.success) {
              message.success("Order placed successfully 🍽️");
              navigate(`/booking-success/${verifyRes.data.orderId}?type=restaurant`);
            } else {
              message.error("Payment verification failed");
            }
            // eslint-disable-next-line no-unused-vars
          } catch (_err) {
            message.error("Payment verification failed");
          }
          finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            message.info("Payment cancelled");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function () {
        setPaying(false);
        message.error("Payment failed. Please try again.");
      });
      rzp.open();
    } catch (err) {
      console.error(err);

      message.error("Payment failed, try again");
    }
  };

  /* ================= UI ================= */
  if (isLoading) return <Skeleton active />;
  if (!restaurant) return <Empty description="Restaurant not found" />;

  return (
    <div className="min-h-screen bg-[#FFF7ED] pb-44">

      {/* ================= HERO ================= */}
      <div className="relative h-[320px]">
        <img
          src={restaurant.images?.[0]?.url || "/restaurant-placeholder.jpg"}
          className="absolute inset-0 w-full h-full object-cover"
          alt={restaurant.name}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

        <div className="absolute bottom-6 left-6 right-6 text-white">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>

          <div className="flex items-center gap-2 mt-1 text-sm">
            <MapPin size={14} />
            {restaurant.city}, {restaurant.location}
          </div>

          <div className="flex gap-3 mt-3">
            <div className="bg-[#F97316] px-3 py-1.5 rounded-lg flex items-center gap-1 font-bold">
              <Star size={14} fill="white" />
              {restaurant.rating}
            </div>
            <Tag color={restaurant.isOpen ? "green" : "red"}>
              {restaurant.isOpen ? "Open Now" : "Closed"}
            </Tag>
          </div>
        </div>
      </div>

      {/* ================= CATEGORY ================= */}
      <div className="sticky top-0 z-40 bg-[#FFF7ED] border-b">
        <div className="flex gap-4 overflow-x-auto px-4 py-4">
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setActiveCategory(cat._id)}
              className={`px-6 py-2 rounded-full font-semibold transition ${activeCategory === cat._id
                ? "bg-[#F97316] text-white"
                : "bg-white border border-[#E5E7EB] text-[#0F172A]"
                }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* ================= SEARCH ================= */}
      <div className="px-4 mt-4">
        <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-xl border border-[#E5E7EB] focus-within:ring-2 focus-within:ring-[#FED7AA]">
          <Search size={18} className="text-gray-400" />
          <input
            placeholder="Search dishes..."
            value={searchItem}
            onChange={(e) => setSearchItem(e.target.value)}
            className="w-full outline-none bg-transparent"
          />
        </div>
      </div>

      {/* ================= MENU ================= */}
      <div className="px-4 mt-6 space-y-5 max-w-5xl mx-auto">
        {itemsLoading ? (
          <Skeleton active />
        ) : filteredItems.length ? (
          filteredItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl p-5 flex gap-5 border border-[#E5E7EB] hover:shadow-lg transition"
            >
              <img
                src={item.image?.url || "/food-placeholder-image.png"}
                className="w-28 h-28 rounded-xl object-cover"
                alt={item.name}
              />

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {item.isVeg ? (
                    <Leaf size={16} className="text-green-600" />
                  ) : (
                    <Flame size={16} className="text-red-600" />
                  )}
                  <h4 className="font-semibold text-lg">
                    {item.name}
                  </h4>
                </div>

                <p className="text-gray-500 text-sm mt-1">
                  {item.description || "Chef special"}
                </p>

                <div className="flex justify-between items-center mt-4">
                  <span className="text-[#F97316] font-bold text-lg">
                    ₹{item.price}
                  </span>

                  <button
                    onClick={() => addItem(item)}
                    className="px-5 py-2 rounded-lg bg-[#F97316] text-white font-semibold hover:bg-[#EA580C]"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <Empty description="No dishes found" />
        )}
      </div>

      {/* ================= CART BAR ================= */}
      {cart.length > 0 && (
        <div
          onClick={() => setDrawerOpen(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0F172A] text-white px-6 py-4 rounded-xl shadow-xl flex gap-6 cursor-pointer"
        >
          <ShoppingBag />
          <span>{cart.length} Items</span>
          <span className="font-bold ml-auto">₹{totalAmount}</span>
        </div>
      )}

      {/* ================= DRAWER ================= */}
      <Drawer
        placement="bottom"
        height="90%"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Confirm Your Order"
      >
        {/* FORM */}
        <div className="bg-[#FFF7ED] rounded-2xl p-4 space-y-4!">
          <InputNumber
            min={1}
            placeholder="Table Number *"
            value={tableNo}
            onChange={(value) => setTableNo(value)}
            className="!rounded-xl "
            style={{ width: "100% "}}
          />
          <Input
            size="large"
            placeholder="Customer Name *"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="!rounded-xl"
          />
          <Input.TextArea
            rows={3}
            placeholder="Cooking instructions (optional)"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="!rounded-xl"
          />
        </div>

        {/* ORDER SUMMARY */}
        <div className="mt-6 bg-white rounded-2xl p-4 border border-[#E5E7EB] space-y-3">
          <h4 className="font-bold text-[#0F172A]">Order Summary</h4>

          {cart.map((item) => (
            <div
              key={item._id}
              className="flex justify-between items-center"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-500">
                  ₹{item.price} × {item.qty}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="small"
                  onClick={() => updateQty(item._id, "dec")}
                >
                  <Minus size={12} />
                </Button>
                <span className="font-semibold">{item.qty}</span>
                <Button
                  size="small"
                  onClick={() => updateQty(item._id, "inc")}
                >
                  <Plus size={12} />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* TOTAL */}
        <div className="mt-6 bg-[#0F172A] text-white rounded-2xl p-4 flex justify-between">
          <span className="font-semibold">Total</span>
          <span className="font-extrabold text-xl">₹{totalAmount}</span>
        </div>

        {/* PAY */}
        <Button
          block
          size="large"
          loading={paying}
          disabled={!tableNo || !customerName.trim()}
          onClick={handlePayment}

          className="mt-6 h-14 rounded-2xl !bg-[#F97316] !text-lg font-bold !text-white !hover:bg-[#EA580C]"
        >
          Pay Securely Online
        </Button>
      </Drawer>
    </div>
  );
};

export default RestaurantDetail;
