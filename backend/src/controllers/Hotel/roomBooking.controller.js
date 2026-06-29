import razorpay from "../../config/razorpay.config.js";
import RoomBooking from "../../models/Hotel/roomBooking.model.js";
import crypto from "crypto"

//  Create Razorpay Order + Temp Booking

export const createOrder = async (req, res) => {
  try {
    const {
      amount,
      hotelId,
      roomId,
      checkIn,
      checkOut,
      guests,
      userId
    } = req.body;

    // Validate required fields
    if (!amount || !hotelId || !roomId || !checkIn || !checkOut || !guests || !userId) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    // Create Razorpay Order
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    // Create temp booking
    const booking = await RoomBooking.create({
      hotelId,
      roomId,
      checkIn,
      checkOut,
      guests,
      amount,
      user: userId,
      receipt: order.receipt,
      orderId: order.id,
      paymentMethod: "online",
      status: "pending"
    });

    res.json({
      success: true,
      order,
      bookingId: booking._id
    });

  } catch (error) {
    console.log("ORDER ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create order"
    });
  }
};

// Verify Payment & Confirm Booking

export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      bookingId
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest("hex");

    // Wrong signature = payment tampered
    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid signature"
      });
    }

    // Update confirmed booking
    const booking = await RoomBooking.findByIdAndUpdate(
      bookingId,
      {
        paymentId: razorpay_payment_id,
        status: "confirmed"
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Payment verified and booking confirmed",
      booking
    });

  } catch (error) {
    console.log("VERIFY ERROR:", error);
    res.status(500).json({ success: false, message: "Payment verification failed" });
  }
};

export const payAtHotelBooking = async (req, res) => {
  try {
    const { 
      hotelId,
      roomId,
      checkIn,
      checkOut,
      guests,
      amount,
      userId
    } = req.body;

  
    const booking = await RoomBooking.create({
      hotelId,
      roomId,
      checkIn,
      checkOut,
      guests,
      amount,
      user: userId,
      paymentMethod: "pay_at_hotel",
      status: "reserved"
    });
    res.json({
      success: true,
      message: "Booking confirmed with Pay at Hotel",
      booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Pay At Hotel Booking failed" });
  }
};


export const getAllRoomBookings = async (req, res) => {
  try {
    const bookings = await RoomBooking.find()
      .populate("hotelId", "name location")
      .populate("roomId", "roomType price")
      .populate("user", "fullName email phone");

    res.status(200).json({
      success: true,
      bookings
    });
  } catch (error) {
    console.error("Error fetching room bookings:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch room bookings"
    });
  }
};
