import Room from "../../models/Hotel/room.model.js";
import Booking from "../../models/Hotel/roomBooking.model.js"

export const getDashboard = async (req, res) => {
  try {
    // Count rooms
    const totalRooms = await Room.countDocuments();

    // Count bookings
    const totalBookings = await Booking.countDocuments();

    // Calculate revenue from confirmed & completed bookings
    const revenueAgg = await Booking.aggregate([
      {
        $match: {
          status: { $in: ["confirmed", "completed"] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    const revenue = revenueAgg[0]?.total || 0;

    res.status(200).json({
      totalRooms,
      totalBookings,
      revenue
    });

  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
