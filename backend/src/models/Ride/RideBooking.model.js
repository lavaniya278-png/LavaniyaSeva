// models/RideBooking.js
import mongoose from "mongoose";

const rideBookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    pickupAddress: {
      type: String,
      required: true,
      trim: true,
    },
    dropAddress: {
      type: String,
      required: true,
      trim: true,
    },
    pickupDate: {
      type: Date,
      required: true,
    },
    pickupTime: {
      type: String, // "14:30" etc.
      required: true,
    },
    passengersCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    vehicleType: {
      type: String,
      enum: ["auto", "sedan", "suv", "traveller"],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "ongoing", "completed", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const RideBooking = mongoose.model("RideBooking", rideBookingSchema);
export default RideBooking;
