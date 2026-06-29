import Hotel from "../../models/Hotel/hotel.model.js";
import Room from "../../models/Hotel/room.model.js";
import imagekit from "../../utils/imagekit.js";

// UPLOAD HOTEL IMAGE
export const uploadHotelImage = async (req, res) => {
  try {
    const { file, fileName } = req.body;
    if (!file || !fileName) {
      return res.status(400).json({
        success: false,
        message: "File and fileName are required",
      });
    }

    const uploaded = await imagekit.upload({
      file: file, // base64 string
      fileName: fileName,
      folder: "/hotels/",
    });

    // Return both url and fileId - IMPORTANT for deletion
    return res.status(200).json({
      success: true,
      url: uploaded.url,
      fileId: uploaded.fileId,
    });

  } catch (error) {
    console.error("Image upload error:", error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// CREATE HOTEL
export const createHotel = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      location,
      city,
      images = [],
      facilities = [],
      rating = 0,
      checkInTime = "12:00 PM",
      checkOutTime = "11:00 AM",
    } = req.body;

    // Validate required fields
    if (!name || !category || !description || !location || !city) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }

    // Validate images - must have at least one with url and fileId
    if (!images || images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one image is required.",
      });
    }

    // Validate each image has url and fileId
    const validImages = images.filter(img => img.url && img.fileId);
    if (validImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Images must contain url and fileId.",
      });
    }

    const hotel = await Hotel.create({
      name,
      category,
      description,
      location,
      city,
      images: validImages,
      facilities,
      rating,
      checkInTime,
      checkOutTime,
      owner: req.user?.id || req.user?._id,
      roomCount: 0
    });

    return res.status(201).json({
      success: true,
      message: "Hotel created successfully",
      data: hotel,
    });

  } catch (error) {
    console.error("Create hotel error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

// GET ALL HOTELS
export const getAllHotels = async (req, res) => {
  try {
    const hotels = await Hotel.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: hotels.length,
      data: hotels,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET HOTEL BY ID (WITH ROOMS)

export const getHotelById = async (req, res) => {
  try {
    const { id } = req.params;

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: "Hotel not found",
      });
    }


    //  Fetch rooms of this hotel
    const rooms = await Room.find({ hotelId: id });

    //  Send combined response
    return res.status(200).json({
      success: true,
      data: {
        hotel,
        rooms,
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Invalid ID or server error",
    });
  }
};

// UPDATE HOTEL
export const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const { images, ...otherData } = req.body;

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: "Hotel not found",
      });
    }

    // If images are being updated, handle old image deletion
    if (images && images.length > 0) {
      // Find images that were removed (exist in old but not in new)
      const newFileIds = images.map(img => img.fileId).filter(Boolean);
      const oldImages = hotel.images || [];

      for (const oldImg of oldImages) {
        if (oldImg.fileId && !newFileIds.includes(oldImg.fileId)) {
          try {
            await imagekit.deleteFile(oldImg.fileId);
            console.log(`Deleted old image: ${oldImg.fileId}`);
          } catch (deleteError) {
            console.error(`Failed to delete image ${oldImg.fileId}:`, deleteError);
          }
        }
      }
    }

    const updatedHotel = await Hotel.findByIdAndUpdate(
      id,
      { ...otherData, images },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Hotel updated successfully",
      data: updatedHotel,
    });

  } catch (error) {
    console.error("Update hotel error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE HOTEL
export const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;

    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: "Hotel not found",
      });
    }

    // Delete all images from ImageKit
    if (hotel.images && hotel.images.length > 0) {
      console.log(`Deleting ${hotel.images.length} images from ImageKit...`);

      for (const img of hotel.images) {
        if (img.fileId) {
          try {
            await imagekit.deleteFile(img.fileId);
            console.log(`Successfully deleted image: ${img.fileId}`);
          } catch (deleteError) {
            console.error(`Failed to delete image ${img.fileId}:`, deleteError.message);
            // Continue with other deletions even if one fails
          }
        } else {
          console.warn("Image missing fileId, cannot delete from ImageKit:", img);
        }
      }
    }

    // Delete hotel from database
    await hotel.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Hotel and all associated images deleted successfully",
    });

  } catch (error) {
    console.error("Delete hotel error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};