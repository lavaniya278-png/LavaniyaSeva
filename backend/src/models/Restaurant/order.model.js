import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },

    tableNo: {
      type: String,
      required: true,
    },

    customerName: {
      type: String,
      required: true,
    },

    instructions: String,

    items: [
      {
        itemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "MenuItem",
        },
        name: String,
        price: Number,
        qty: Number,
        isVeg: Boolean,
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },

    payment: {
      razorpayOrderId: String,
      razorpayPaymentId: String,
      status: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending",
      },
    },

    orderStatus: {
      type: String,
      enum: ["placed", "preparing", "ready", "served", "cancelled"],
      default: "placed",
    },
  },
  { timestamps: true }
);

export default mongoose.model("RestaurantOrder", orderSchema);
