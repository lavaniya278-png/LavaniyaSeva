import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useSWR from "swr";
import { fetcher } from "../utils/fetcher";
import ImageGallery from "../components/ImageGallery";
import { IndianRupee, Share2 } from "lucide-react";
import { toast } from "react-toastify";
import api from "../utils/api";
import { useAuth } from "../contexts/AuthContext";
import Loader from "../components/Shared/Loader";
import Error from "../components/Shared/Error";
import { loadRazorpay } from "../utils/loadRazorpay";   // ✅ ADD THIS IMPORT
import ShareButton from "../components/Shared/ShareButton";


const RoomDetail = () => {
  const { hotelId, roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data, isLoading, error } = useSWR(`/rooms/${roomId}`, fetcher);
  const room = data?.data;

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  // 👇 NEW FIXED STATE FOR PAYMENT LOADING
  const [loadingPayment, setLoadingPayment] = useState(false);


  const handlePayment = async (method) => {
    try {
      // 🚫 Prevent multiple clicks
      if (loadingPayment) return;
      setLoadingPayment(true);

      const userId = user?._id || user?.id;

      // LOGIN CHECK
      if (!userId) {
        toast.info("Please login to continue booking");
        navigate("/login");
        return;
      }

      // DATE VALIDATION
      if (!checkIn || !checkOut) {
        toast.error("Please select check-in and check-out dates");
        return;
      }

      // Ensure checkout > checkin
      if (new Date(checkOut) <= new Date(checkIn)) {
        toast.error("Check-out must be after check-in");
        return;
      }


      /**************************
       *  PAY AT HOTEL
       **************************/
      if (method === "pay_at_hotel") {
        const res = await api.post("/room-booking/pay-at-hotel", {
          hotelId,
          roomId,
          checkIn,
          checkOut,
          guests,
          amount: room.price,
          userId
        });

        toast.success("Room reserved! Pay at hotel.");
        navigate(`/booking-success/${res.data.booking._id}`);
        return;
      }


      /**************************
       *  ONLINE PAYMENT (Razorpay)
       **************************/
      const loaded = await loadRazorpay();
      if (!loaded) {
        toast.error("Payment gateway failed to load");
        return;
      }

      const orderRes = await api.post("/room-booking/create-order", {
        amount: room.price,
        hotelId,
        roomId,
        checkIn,
        checkOut,
        guests,
        userId
      });

      const { order, bookingId } = orderRes.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "LavaniyaSeva",
        description: room.roomType,
        order_id: order.id,

        handler: async function (response) {
          const verifyRes = await api.post("/room-booking/verify-payment", {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
            bookingId
          });

          if (verifyRes.data.success) {
            toast.success("Payment successful! Booking confirmed.");
           navigate(`/booking-success/${bookingId}?type=room&redirect=/hotels`);

          } else {
            toast.error("Payment verification failed");
          }
        },

        theme: { color: "#4f46e5" }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error("PAYMENT ERROR:", error);
      toast.error("Payment failed");
    } finally {
      setLoadingPayment(false);
    }
  };


  /** RENDER **/
  if (isLoading) return <Loader />;
  if (error) return <Error message={error.message} />;


  return (
    <div className="max-w-5xl mx-auto px-6 py-10">

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold">{room.roomType}</h1>

        <ShareButton
          title={room?.roomType}
          text={`Check out this room at our hotel. Price: ₹${room?.price}/night.`}
          url={window.location.href}
        >
          <div className="p-2 hover:bg-gray-100 rounded-full transition" aria-label="Share">
            <Share2 size={22} className="text-gray-600" />
          </div>
        </ShareButton>
      </div>


      <ImageGallery images={room.images} />

      <div className="mt-8 space-y-6">

        <p className="text-lg text-gray-700">{room.description}</p>

        <div className="flex gap-8">
          <div>
            <p className="text-sm text-gray-500">Price</p>
            <p className="text-3xl font-bold flex items-center gap-1">
              <IndianRupee /> {room.price}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Guests</p>
            <p className="text-lg font-semibold">{room.capacity} allowed</p>
          </div>
        </div>


        <div>
          <h2 className="text-xl font-semibold mb-3">Amenities</h2>
          <div className="flex flex-wrap gap-2">
            {room.amenities.map((a, i) => (
              <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-xl text-sm">
                {a}
              </span>
            ))}
          </div>
        </div>


        {/* BOOKING FORM */}
        <div className="mt-10 p-6 bg-white shadow rounded-xl">

          <h2 className="text-2xl font-bold mb-4">Book this Room</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* CHECKIN */}
            <div>
              <label>Check-in</label>
              <input
                type="date"
                className="w-full border p-3 rounded"
                onChange={(e) => setCheckIn(e.target.value)}
              />
            </div>

            {/* CHECKOUT */}
            <div>
              <label>Check-out</label>
              <input
                type="date"
                className="w-full border p-3 rounded"
                onChange={(e) => setCheckOut(e.target.value)}
              />
            </div>

            {/* GUESTS */}
            <div>
              <label>Guests</label>
              <select
                className="w-full border p-3 rounded"
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                {[...Array(room.capacity).keys()].map((num) => (
                  <option key={num + 1} value={num + 1}>
                    {num + 1}
                  </option>
                ))}
              </select>
            </div>

          </div>


          {/* BUTTONS */}
          <div className="flex gap-4 mt-6">

            <button
              onClick={() => handlePayment("online")}
              disabled={loadingPayment}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl"
            >
              {loadingPayment ? "Processing..." : "Pay Online"}
            </button>

            <button
              onClick={() => handlePayment("pay_at_hotel")}
              disabled={loadingPayment}
              className="w-full bg-green-600 text-white py-3 rounded-xl"
            >
              {loadingPayment ? "Saving..." : "Pay at Hotel"}
            </button>

          </div>

          <p className="text-xs text-gray-600 mt-2 text-right">
            No online payment required. Pay at hotel during check-in.
          </p>

        </div>

      </div>

    </div>
  );
};

export default RoomDetail;
