import Restaurant from "../../models/Restaurant/restaurant.model.js";
import imagekit from "../../utils/imagekit.js";

/* ================= PUBLIC ================= */
export const getPublicRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ isOpen: true })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants,
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};



/* ===================== UPLOAD RESTAURANT IMAGE ===================== */
export const uploadRestaurantImage = async (req, res) => {
  try {
    const { file, fileName } = req.body;

    if (!file || !fileName) {
      return res.status(400).json({
        success: false,
        message: "File and fileName are required",
      });
    }

    const uploaded = await imagekit.upload({
      file,
      fileName,
      folder: "/restaurants/",
    });

    return res.status(200).json({
      success: true,
      url: uploaded.url,
      fileId: uploaded.fileId,
    });

  } catch (error) {
    console.error("Restaurant image upload error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ===================== CREATE RESTAURANT ===================== */
export const createRestaurant = async (req, res) => {
  try {
    const {
      name,
      type,
      description,
      address,
      city,
      services = [],
      images = [],
      isOpen = true,
    } = req.body;


    if (!name || !type || !address || !city) {
      return res.status(400).json({
        success: false,
        message: "Name, type, address and city are required",
      });
    }

    if (!images || images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one image is required",
      });
    }

    const validImages = images.filter(img => img.url && img.fileId);
    if (validImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Images must contain url and fileId",
      });
    }

    const restaurant = await Restaurant.create({
      ownerId: req.userDoc._id,
      name,
      type,
      description,
      address,
      city,
      services,
      images: validImages,
      isOpen,
    });

    return res.status(201).json({
      success: true,
      message: "Restaurant created successfully",
      data: restaurant,
    });

  } catch (error) {
    console.error("Create restaurant error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ===================== GET MY RESTAURANTS ===================== */
export const getMyRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({
      isOpen: true,
      ownerId: req.userDoc._id,
    }).sort({ createdAt: -1 });


    return res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ===================== GET RESTAURANT BY ID ===================== */
export const getRestaurantById = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: restaurant,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Invalid ID or server error",
    });
  }
};

/* ===================== UPDATE RESTAURANT ===================== */
export const updateRestaurant = async (req, res) => {
  try {
    const { id } = req.params;
    const { images, ...otherData } = req.body;

    const restaurant = await Restaurant.findOne({ _id: id, ownerId: req.userDoc._id });

    if (!restaurant)
      return res.status(403).json({ success: false, message: "Unauthorized" });

    // Delete removed images from ImageKit
    if (images && images.length > 0) {
      const newFileIds = images.map(img => img.fileId).filter(Boolean);

      for (const oldImg of restaurant.images || []) {
        if (oldImg.fileId && !newFileIds.includes(oldImg.fileId)) {
          try {
            await imagekit.deleteFile(oldImg.fileId);
          } catch (err) {
            console.error("Image delete failed:", err.message);
          }
        }
      }
    }

    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      { _id: id, ownerId: req.userDoc._id },
      { ...otherData, images },
      { new: true, runValidators: true }
    );



    return res.status(200).json({
      success: true,
      message: "Restaurant updated successfully",
      data: updatedRestaurant,
    });

  } catch (error) {
    console.error("Update restaurant error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ===================== DELETE RESTAURANT ===================== */
export const deleteRestaurant = async (req, res) => {
  try {
    const { id } = req.params;

    const restaurant = await Restaurant.findById({ _id: id, ownerId: req.userDoc._id });

    if (!restaurant)
      return res.status(403).json({ success: false, message: "Unauthorized" });

    // Delete images from ImageKit
    for (const img of restaurant.images || []) {
      if (img.fileId) {
        try {
          await imagekit.deleteFile(img.fileId);
        } catch (err) {
          console.error("Failed to delete image:", err.message);
        }
      }
    }

    await restaurant.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Restaurant deleted successfully",
    });

  } catch (error) {
    console.error("Delete restaurant error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
