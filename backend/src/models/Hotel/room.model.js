import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

// Image Schema for rooms
const imageSchema = new Schema({
  url: {
    type: String,
    required: true
  },
  fileId: {
    type: String,
    required: true
  }
}, { _id: false });

// Room Schema
const roomSchema = new Schema(
  {
    hotelId: {
      type: Schema.Types.ObjectId,
      ref: "Hotel",
      required: [true, "Hotel ID is required"]
    },
    roomType: {
      type: String,
      required: [true, "Room type is required"],
      enum: ["Single", "Double", "Deluxe", "Suite", "Family Room", "Dormitory"],
      default: "Single"
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"]
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1"]
    },
    totalRooms: {
      type: Number,
      required: [true, "Total rooms is required"],
      min: [1, "Total rooms must be at least 1"]
    },
    availableRooms: {
      type: Number,
      required: [true, "Available rooms is required"],
      min: [0, "Available rooms cannot be negative"]
    },
    amenities: {
      type: [String],
      default: []
    },
    images: {
      type: [imageSchema],
      default: []
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Validation: availableRooms cannot exceed totalRooms
roomSchema.pre("save", function (next) {
  if (this.availableRooms > this.totalRooms) {
    this.availableRooms = this.totalRooms;
  }
  next();
});

// Index for faster queries
roomSchema.index({ hotelId: 1, roomType: 1 });
roomSchema.index({ price: 1 });
roomSchema.index({ availableRooms: 1 });

const Room = models.Room || model("Room", roomSchema);

export default Room;
