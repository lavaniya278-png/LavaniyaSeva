import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

// IMAGE SCHEMA - New schema for storing image data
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




// HOTEL SCHEMA
const hotelSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Hotel name is required"],
      trim: true
    },

    slug: {
      type: String,
      unique: true
    },

    category: {
      type: String,
      required: [true, "Hotel category is required"],
      enum: [
        "Luxury 5 Star",
        "Luxury 4 Star",
        "Luxury 3 Star",
        "Luxury 2 Star",
        "Luxury 1 Star",
        "Normal"
      ],
      default: "Normal",
      message: ["Category is either: Luxury 5 Star, Luxury 4 Star, Luxury 3 Star, Luxury 2 Star, Luxury 1 Star, Normal"]
    },

    description: {
      type: String,
      required: [true, "Hotel description is required"],
      trim: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    city: {
      type: String,
      required: true,
      trim: true
    },

    // Updated: Now stores array of {url, fileId} objects
    images: {
      type: [imageSchema],
      required: true,
      validate: {
        validator: function(v) {
          return v && v.length > 0;
        },
        message: "At least one image is required"
      }
    },

    facilities: {
      type: [String],
      required: true
    },

    rating: {
      type: Number,
      default: 0
    },

    roomCount: {
      type: Number,
      default: 0,
      min: [0, "Room count cannot be negative"]
    },

    checkInTime: {
      type: String,
      required: true,
      default: "12:00 PM",
    },

    checkOutTime: {
      type: String,
      required: true,
      default: "11:00 AM",
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

// Generate slug before saving
hotelSchema.pre("save", function (next) {
  if (!this.isModified("name")) return next();

  this.slug =
    this.name.toLowerCase().split(" ").join("-") + "-" + Date.now();

  next();
});

const Hotel = models.Hotel || model("Hotel", hotelSchema);

export default Hotel;