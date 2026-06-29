import mongoose from "mongoose";
const { Schema, model, models } = mongoose;


const restaurantSchema = new Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },


    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["Restaurant", "Dhaba", "Cafe", "Bakery", "Food Stall", "Cloud Kitchen"],
      default: "Restaurant",
    },

    city: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    description: String,

    services: [String],

    images: [
      {
        url: String,
        fileId: String,
      },
    ],

    platformFeePercent: {
      type: Number,
      default: 10,
    },

    isOpen: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);
const Restaurant = models.Restaurant || model("Restaurant", restaurantSchema);
export default Restaurant;
