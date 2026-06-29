// backend/models/Ride/Vehicle.model.js
import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

const vehicleSchema = new Schema(
    {
        type: {
            type: String,
            enum: ["Bike", "Auto", "Car", "Taxi", "Bus", "Other"],
            required: true,
        },
        model: {
            type: String,
            trim: true,
        },
        number: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        color: {
            type: String,
            trim: true,
        },
        fuelType: {
            type: String,
            enum: ["Petrol", "Diesel", "CNG", "EV", "Other"],
            default: "Petrol",
        },

        // ⭐ SINGLE IMAGE (ImageKit)
        image_url: {
            type: String,
            default: ""
        },
        image_fileId: {
            type: String,
            default: ""
        },

        isActive: {
            type: Boolean,
            default: true,
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }

    },
    { timestamps: true }
);

const Vehicle = models.Vehicle || model("Vehicle", vehicleSchema);

export default Vehicle;
