// controllers/rideBookingController.js
import RideBooking from "../models/RideBooking.js";


export const createRideBooking = async (req, res) => {
  try {
    const {
      name,
      phone,
      pickupAddress,
      dropAddress,
      pickupDate,
      pickupTime,
      passengersCount,
      vehicleType,
      notes,
    } = req.body;

    if (
      !name ||
      !phone ||
      !pickupAddress ||
      !dropAddress ||
      !pickupDate ||
      !pickupTime ||
      !vehicleType
    ) {
      return res.status(400).json({ message: "All required fields are needed" });
    }

    const booking = await RideBooking.create({
      user: req.user?._id || null, // if logged in
      name,
      phone,
      pickupAddress,
      dropAddress,
      pickupDate,
      pickupTime,
      passengersCount,
      vehicleType,
      notes,
    });

    res.status(201).json(booking);
  } catch (error) {
    console.error("Create ride booking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get all ride bookings (admin)
// @route   GET /api/rides/bookings
// @access  Admin
export const getRideBookings = async (req, res) => {
  try {
    const bookings = await RideBooking.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email");

    res.json(bookings);
  } catch (error) {
    console.error("Get ride bookings error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get single ride booking
// @route   GET /api/rides/bookings/:id
// @access  Admin (or user who created)
export const getRideBookingById = async (req, res) => {
  try {
    const booking = await RideBooking.findById(req.params.id).populate(
      "user",
      "name email"
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (error) {
    console.error("Get ride booking by id error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Update booking status
// @route   PATCH /api/rides/bookings/:id/status
// @access  Admin
export const updateRideBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowed = [
      "pending",
      "confirmed",
      "ongoing",
      "completed",
      "cancelled",
    ];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const booking = await RideBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    booking.status = status;
    await booking.save();

    res.json(booking);
  } catch (error) {
    console.error("Update ride booking status error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Delete ride booking
// @route   DELETE /api/rides/bookings/:id
// @access  Admin
export const deleteRideBooking = async (req, res) => {
  try {
    const booking = await RideBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    await booking.deleteOne();
    res.json({ message: "Booking deleted" });
  } catch (error) {
    console.error("Delete ride booking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
