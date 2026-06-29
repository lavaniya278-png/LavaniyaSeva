import Vehicle from "../../models/Ride/vehicle.model.js";
import imagekit from "../../utils/imagekit.js";

/** =============== UPLOAD IMAGE =============== */
export const uploadVehicleImage = async (req, res) => {
    try {
        const { file, fileName } = req.body;

        if (!file || !fileName) {
            return res.status(400).json({
                success: false,
                message: "file and fileName are required",
            });
        }

        // safe base64 split
        const base64Data = file.includes(",") ? file.split(",")[1] : file;

        const uploaded = await imagekit.upload({
            file: base64Data,
            fileName,
            folder: "/vehicles/",
        });

        return res.status(200).json({
            success: true,
            url: uploaded.url,
            fileId: uploaded.fileId,
        });

    } catch (err) {
        console.error("Vehicle Image Upload Error:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
};



/** =============== CREATE VEHICLE =============== */
export const createVehicle = async (req, res) => {
    try {
        const {
            type,
            model,
            number,
            color,
            fuelType,
            imageBase64,
            owner,
            isActive
        } = req.body;

        if (!type || !number) {
            return res.status(400).json({
                success: false,
                message: "Vehicle type and number are required",
            });
        }

        // duplicate check
        const existing = await Vehicle.findOne({ number });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Vehicle number already exists",
            });
        }

        let uploadRes = null;

        /** 🔥 SAFE UPLOAD ONLY IF VALID BASE64 EXISTS */
        if (imageBase64 && imageBase64.trim() !== "") {

            const base64Data = imageBase64.includes(",")
                ? imageBase64.split(",")[1]
                : imageBase64;

            uploadRes = await imagekit.upload({
                file: base64Data,
                fileName: `vehicle_${Date.now()}.jpg`,
                folder: "/vehicles/",
            });
        }

        /** 👈 NOW SAVE OWNER TOO */
        const vehicle = await Vehicle.create({
            type,
            model,
            number,
            color,
            fuelType,
            owner,  // IMPORTANT
            isActive: typeof isActive === "boolean" ? isActive : true,
            image_url: uploadRes?.url || "",
            image_fileId: uploadRes?.fileId || "",
        });

        return res.status(201).json({
            success: true,
            message: "Vehicle created successfully",
            vehicle,
        });

    } catch (err) {
        console.error("Create Vehicle Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};



/** =============== GET VEHICLES =============== */
export const getVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.find()
            .populate("owner", "fullName phone avatar")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, vehicles });

    } catch (err) {
        console.error("Get Vehicles Error:", err);
        res.status(500).json({
            success: false,
            message: "Failed to fetch vehicles",
        });
    }
};



/** =============== UPDATE VEHICLE =============== */
export const updateVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            type,
            model,
            number,
            color,
            fuelType,
            isActive,
            imageBase64,
            removeImage
        } = req.body;

        const vehicle = await Vehicle.findById(id);
        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // duplicate
        if (number && number !== vehicle.number) {
            const existing = await Vehicle.findOne({ number });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: "Vehicle number already exists"
                });
            }
        }

        /** 🧹 REMOVE IMAGE */
        if (removeImage === true || removeImage === "true") {
            if (vehicle.image_fileId) {
                try {
                    await imagekit.deleteFile(vehicle.image_fileId);
                } catch { }
            }
            vehicle.image_url = "";
            vehicle.image_fileId = "";
        }

        /** 🖼️ NEW IMAGE UPLOAD */
        if (imageBase64 && imageBase64.trim() !== "") {

            if (vehicle.image_fileId) {
                try {
                    await imagekit.deleteFile(vehicle.image_fileId);
                } catch { }
            }

            const base64Data = imageBase64.includes(",")
                ? imageBase64.split(",")[1]
                : imageBase64;

            const upload = await imagekit.upload({
                file: base64Data,
                fileName: `vehicle_${Date.now()}.jpg`,
                folder: "/vehicles/",
            });

            vehicle.image_url = upload.url;
            vehicle.image_fileId = upload.fileId;
        }

        // basic fields
        if (type !== undefined) vehicle.type = type;
        if (model !== undefined) vehicle.model = model;
        if (number !== undefined) vehicle.number = number;
        if (color !== undefined) vehicle.color = color;
        if (fuelType !== undefined) vehicle.fuelType = fuelType;
        if (typeof isActive === "boolean") vehicle.isActive = isActive;

        await vehicle.save();

        res.json({ success: true, message: "Vehicle updated", vehicle });

    } catch (err) {
        console.error("Update Vehicle Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};



/** =============== DELETE VEHICLE =============== */
export const deleteVehicle = async (req, res) => {
    try {
        const { id } = req.params;

        const vehicle = await Vehicle.findById(id);
        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        if (vehicle.image_fileId) {
            try {
                await imagekit.deleteFile(vehicle.image_fileId);
            } catch {}
        }

        await vehicle.deleteOne();

        res.json({ success: true, message: "Vehicle deleted" });

    } catch (err) {
        console.error("Delete Vehicle Error:", err);
        res.status(500).json({ success: false, message: "Failed to delete vehicle" });
    }
};
