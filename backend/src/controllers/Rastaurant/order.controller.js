import razorpay from "../../config/razorpay.config.js";
import Order from "../../models/Restaurant/order.model.js";
import Restaurant from "../../models/Restaurant/restaurant.model.js";
import { sendEmail } from "../../utils/sendEmail.js";
import crypto from "crypto";
import { io } from "../../server.js";



/* ================= CREATE RAZORPAY ORDER ================= */
export const createRazorpayOrder = async (req, res) => {
  try {
    const {
      amount,
      restaurantId,
      tableNo,
      customerName,
      instructions,
      items,
    } = req.body;

    if (!amount || !restaurantId || !tableNo || !customerName || !items?.length) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const razorOrder = await razorpay.orders.create({
      amount: Number(amount),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    const order = await Order.create({
      restaurantId,
      tableNo,
      customerName,
      instructions,
      items: items.map((i) => ({
        itemId: i._id,
        name: i.name,
        price: i.price,
        qty: i.qty,
        isVeg: i.isVeg,
      })),
      totalAmount: amount / 100,
      payment: {
        razorpayOrderId: razorOrder.id,
        status: "pending",
      },
    });

    res.status(201).json({
      key: process.env.RAZORPAY_KEY_ID,
      orderId: razorOrder.id,
      dbOrderId: order._id,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({ message: "Failed to create order" });
  }
};

/* ================= VERIFY PAYMENT ================= */
export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      dbOrderId,
    } = req.body;

    /* ---------- VERIFY SIGNATURE ---------- */
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    /* ---------- UPDATE ORDER ---------- */
    const order = await Order.findById(dbOrderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.payment.razorpayPaymentId = razorpay_payment_id;
    order.payment.status = "paid";
    order.orderStatus = "placed";
    await order.save();



    // 🔥 GET RESTAURANT BASIC INFO (Only Required Fields)
    const restaurantBasic = await Restaurant
      .findById(order.restaurantId)
      .select("name address city");

    // 🔥 CLEAN PRINT PAYLOAD
    const printableOrder = {
      _id: order._id,
      restaurantId: order.restaurantId,

      restaurantName: restaurantBasic?.name || "",
      restaurantAddress: restaurantBasic?.address || "",
      restaurantCity: restaurantBasic?.city || "",

      tableNo: order.tableNo,
      customerName: order.customerName,
      instructions: order.instructions,

      items: order.items.map(item => ({
        name: item.name,
        price: item.price,
        qty: item.qty,
        isVeg: item.isVeg
      })),

      totalAmount: order.totalAmount,
      createdAt: order.createdAt
    };

    // 🔥 EMIT CLEAN OBJECT
    io.to(order.restaurantId.toString())
      .emit("new-order", printableOrder);

    /* ---------- GET RESTAURANT OWNER EMAIL ---------- */
    const restaurant = await Restaurant
    
      .findById(order.restaurantId)
      .populate("ownerId", "email name");

    if (restaurant?.ownerId?.email) {

      const itemsHtml = order.items
        .map(
          (item) => `
        <tr>
          <td style="padding:8px;border:1px solid #ddd;">${item.name}</td>
          <td style="padding:8px;border:1px solid #ddd;text-align:center;">
            ${item.qty}
          </td>
          <td style="padding:8px;border:1px solid #ddd;text-align:right;">
            ₹${item.price}
          </td>
        </tr>
      `
        )
        .join("");

      await sendEmail(
        restaurant.ownerId.email,   // ✅ real restaurant email
        "🍽️ New Food Order Received",
        `
    <div style="font-family:Arial,sans-serif">
      <h2 style="color:#ea580c;">New Order Received 🍽️</h2>

      <p><b>Order ID:</b> ${order._id}</p>
      <p><b>Customer:</b> ${order.customerName}</p>
      <p><b>Table No:</b> ${order.tableNo}</p>
      <p><b>Order Time:</b> ${new Date(order.createdAt).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        }</p>
      
      <p><b>Special Instructions:</b></p>
    <p style="padding:10px;background:#f9fafb;border-left:4px solid #f97316;">
      ${order.instructions ? order.instructions : "No special instructions"}
    </p>
      <h3>Ordered Items</h3>

      <table style="border-collapse:collapse;width:100%;">
        <thead>
          <tr style="background:#f97316;color:white;">
            <th style="padding:8px;border:1px solid #ddd;">Item</th>
            <th style="padding:8px;border:1px solid #ddd;">Qty</th>
            <th style="padding:8px;border:1px solid #ddd;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <h3 style="margin-top:16px;">
        Total Amount: ₹${order.totalAmount}
      </h3>

      <p style="margin-top:20px;color:#555;">
        Please prepare the order as soon as possible.
      </p>
    </div>
    `
      );


    }


    res.status(200).json({
      success: true,
      orderId: order._id,
    });
  } catch (error) {
    console.error("VERIFY ERROR:", error);
    res.status(500).json({ message: "Payment verification failed" });
  }
};



/* ================= GET RESTAURANT ORDERS (OWNER) ================= */
export const getRestaurantOrders = async (req, res) => {
  try {
    const { restaurantId } = req.query;

    if (!restaurantId) {
      return res.status(400).json({
        success: false,
        message: "restaurantId is required",
      });
    }

    const restaurant = await Restaurant.findOne({
      _id: restaurantId,
      ownerId: req.userDoc._id,
    });



    if (!restaurant) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized restaurant access",
      });
    }

    const orders = await Order.find({
      restaurantId,
      "payment.status": "paid",
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: orders });

  } catch (error) {
    console.error("GET RESTAURANT ORDERS ERROR:", error);
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
};


/* ================= GET ORDER BY ID (PUBLIC - BOOKING SUCCESS) ================= */
export const getRestaurantOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).select(
      "customerName tableNo items totalAmount payment orderStatus createdAt"
    ).populate("restaurantId", "name");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        _id: order._id,
        customerName: order.customerName,
        tableNo: order.tableNo,
        restaurantName: order.restaurantId?.name || "",
        items: order.items.map((item) => ({
          name: item.name,
          price: item.price,
          qty: item.qty,
          isVeg: item.isVeg,
        })),

        totalAmount: order.totalAmount,
        paymentStatus: order.payment.status,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    console.error("GET ORDER BY ID ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Invalid order reference ID",
    });
  }
};


/* ================= UPDATE ORDER STATUS (OWNER) ================= */
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    const allowedStatus = ["placed", "preparing", "ready", "served", "cancelled"];
    if (!allowedStatus.includes(orderStatus)) {
      return res.status(400).json({ message: "Invalid order status" });
    }



    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }


    if (["served", "cancelled"].includes(order.orderStatus)) {
      return res.status(400).json({
        message: "Order already completed",
      });
    }


    const restaurant = await Restaurant.findOne({
      _id: order.restaurantId,
      ownerId: req.userDoc._id,
    });

    if (!restaurant) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    order.orderStatus = orderStatus;
    await order.save();

    // 🔥 LIVE UPDATE
    io.to(order.restaurantId.toString())
      .emit("order-status-updated", order);

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error("UPDATE ORDER STATUS ERROR:", error);
    res.status(500).json({ success: false, message: "Failed to update order status" });
  }
};


/* ================= GET CUSTOMER ORDERS ================= */
export const getCustomerOrders = async (req, res) => {
  const { customerName } = req.query;
  const orders = await Order.find({
    customerName,
  }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
}

/* ================= DELETE ORDER ================= */
export const deleteOrder = async (req, res) => {
  const { orderId } = req.params;
  const order = await Order.findByIdAndDelete(orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json({ success: true, message: "Order deleted successfully" });
}


