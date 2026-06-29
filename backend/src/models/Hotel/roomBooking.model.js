import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

const roomBookingSchema = new Schema({
    hotelId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hotel",
        required: true
    },

    roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    checkIn: {
        type: Date,
        required: true
    },

    checkOut: {
        type: Date,
        required: true
    },

    guests: {
        type: Number,
        required: true
    },

    amount: {
        type: Number,
        required: true
    },

    receipt: {
        type: String   // Razorpay unique receipt
    },

    orderId: {
        type: String   // Razorpay order ID
    },
    paymentId: {
        type: String   // Razorpay payment ID
    },
    paymentMethod: {
        type: String,
        enum: ["online", "pay_at_hotel"],
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled","reserved"],
        default: "pending"
    }

}, { timestamps: true });

export default models.RoomBooking || model("RoomBooking", roomBookingSchema);
