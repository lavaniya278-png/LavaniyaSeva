import Room from "../../models/Hotel/room.model.js";
import { connection } from "../../config/db.config.js";
import Hotel from "../../models/Hotel/hotel.model.js";
import imagekit from "../../utils/imagekit.js";

// Upload Room Image
export const uploadRoomImage = async (req, res) => {
  try {
    const { file, fileName } = req.body;

    if (!file || !fileName) {
      return res.status(400).json({
        success: false,
        message: "file and fileName are required",
      });
    }

    const uploaded = await imagekit.upload({
      file,
      fileName,
      folder: "/rooms/"
    });

    return res.status(200).json({
      success: true,
      url: uploaded.url,
      fileId: uploaded.fileId,
    });

  } catch (error) {
    console.error("Room Image Upload Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create Room
export const createRoom = async (req, res) => {
  try {
    const {
      hotelId,
      roomType,
      price,
      capacity,
      totalRooms,
      availableRooms,
      amenities = [],
      images = [],
      description
    } = req.body;

    if (!hotelId) {
      return res.status(400).json({ success: false, message: "hotelId is required" });
    }

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ success: false, message: "Hotel not found" });
    }

    // Validate images have url and fileId
    const validImages = images.filter((img) => img.url && img.fileId);

    const room = await Room.create({
      hotelId,
      roomType,
      price,
      capacity,
      totalRooms,
      availableRooms,
      amenities,
      images: validImages,
      description,
    });

    // Update hotel's room count
    await Hotel.findByIdAndUpdate(hotelId, {
      $inc: { roomsCount: 1 }
    });

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: room,
    });

  } catch (error) {
    console.error("Create Room Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Rooms with Filters, Search, Pagination & Sort
export const getHotelRooms = async (req, res) => {
  try {
    const {
      hotelId,
      page = 1,
      limit = 10,
      q = "",
      type,
      minPrice,
      maxPrice,
      amenities,
      onlyAvailable,
      sortBy
    } = req.query;

    // Build query
    const query = {};

    // Hotel filter (required)
    if (hotelId) {
      query.hotelId = hotelId;
    }

    // Search by room type
    if (q) {
      query.roomType = { $regex: q, $options: "i" };
    }

    // Room type filter
    if (type) {
      query.roomType = type;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Amenities filter
    if (amenities) {
      const amenityList = amenities.split(",").filter(Boolean);
      if (amenityList.length > 0) {
        query.amenities = { $all: amenityList };
      }
    }

    // Only available filter
    if (onlyAvailable === "true") {
      query.availableRooms = { $gt: 0 };
    }

    // Build sort
    let sort = { createdAt: -1 }; // default: newest first

    if (sortBy) {
      switch (sortBy) {
        case "price_asc":
          sort = { price: 1 };
          break;
        case "price_desc":
          sort = { price: -1 };
          break;
        case "available_desc":
          sort = { availableRooms: -1 };
          break;
        case "newest":
          sort = { createdAt: -1 };
          break;
        default:
          sort = { createdAt: -1 };
      }
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [rooms, total] = await Promise.all([
      Room.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Room.countDocuments(query)
    ]);

    return res.status(200).json({
      success: true,
      data: rooms,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });

  } catch (error) {
    console.error("Get Rooms Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Room
export const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate("hotelId", "name city");

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    return res.status(200).json({
      success: true,
      data: room,
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update Room
export const updateRoom = async (req, res) => {
  const session = await connection.startSession();
  session.startTransaction();

  try {
    const { images, totalRooms, availableRooms, ...otherData } = req.body;

    const room = await Room.findById(req.params.id).session(session);

    if (!room) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    // Delete removed images from ImageKit (outside transaction)
    if (images && images.length >= 0) {
      const newFileIds = images.map((i) => i.fileId).filter(Boolean);
      const oldImages = room.images || [];

      for (const oldImg of oldImages) {
        if (oldImg.fileId && !newFileIds.includes(oldImg.fileId)) {
          try {
            await imagekit.deleteFile(oldImg.fileId);
            console.log(`Deleted old room image: ${oldImg.fileId}`);
          } catch (err) {
            console.error(`Failed to delete image ${oldImg.fileId}:`, err.message);
          }
        }
      }
    }

    const updatePayload = { ...otherData };

    if (images !== undefined) {
      updatePayload.images = images;
    }

    if (totalRooms !== undefined) {
      updatePayload.totalRooms = totalRooms;
    }

    if (availableRooms !== undefined) {
      updatePayload.availableRooms = availableRooms;
    }

    // Check if totalRooms or availableRooms are being updated to maintain consistency
    let totalRoomsChange = 0;
    if (totalRooms !== undefined && totalRooms !== room.totalRooms) {
      totalRoomsChange = totalRooms - room.totalRooms;
    }

    // Update the room within the transaction
    const updated = await Room.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true, runValidators: true, session }
    );

    // Update hotel's room count if totalRooms changed
    if (totalRoomsChange !== 0) {
      await Hotel.findByIdAndUpdate(room.hotelId, {
        $inc: { roomsCount: totalRoomsChange }
      }, { session });
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: updated,
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Update Room Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Room
// Toggle Room Active Status
export const toggleRoomStatus = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    room.isActive = !room.isActive;
    await room.save();

    return res.status(200).json({
      success: true,
      message: `Room status set to ${room.isActive ? "Active" : "Inactive"}`,
      data: room,
    });

  } catch (error) {
    console.error("Toggle Room Status Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteRoom = async (req, res) => {
  const session = await connection.startSession();
  session.startTransaction();

  try {
    const room = await Room.findById(req.params.id).session(session);

    if (!room) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    // Delete room images from ImageKit (ImageKit deletion is outside the transaction,
    // but we proceed with the transaction only if the room is found)
    if (room.images && room.images.length > 0) {
      console.log(`Deleting ${room.images.length} room images from ImageKit...`);
      
      for (const img of room.images) {
        if (img.fileId) {
          try {
            await imagekit.deleteFile(img.fileId);
            console.log(`Deleted room image: ${img.fileId}`);
          } catch (err) {
            // Log the error but do not fail the transaction, as the main goal is to delete the room.
            // A separate cleanup process might be needed for orphaned ImageKit files.
            console.error(`Failed to delete image ${img.fileId}:`, err.message);
          }
        }
      }
    }

    // Update hotel's room count within the transaction
    await Hotel.findByIdAndUpdate(room.hotelId, {
      $inc: { roomsCount: -1 }
    }, { session });

    // Delete the room within the transaction
    await Room.findByIdAndDelete(req.params.id, { session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Room and associated data deleted successfully",
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Delete Room Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};