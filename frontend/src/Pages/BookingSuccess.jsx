import React from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import useSWR from "swr";
import { fetcher } from "../utils/fetcher";

const BookingSuccess = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  // query params
  const type = searchParams.get("type") || "booking";
  const redirect = searchParams.get("redirect") || "/";

  /* ================= CONDITIONAL FETCH ================= */
  const shouldFetchOrder = type === "restaurant";

  const { data, isLoading, error } = useSWR(
    shouldFetchOrder && id ? `/orders/${id}` : null,
    fetcher
  );

  const order = data?.data;

  /* ================= UI CONFIG ================= */
  const config = {
    room: {
      title: "Room Booked Successfully 🏨",
      subtitle: "Your stay has been confirmed. Have a great trip!",
    },
    restaurant: {
      title: "Order Placed Successfully 🍽️",
      subtitle: "Your food is being prepared. Sit back & relax!",
    },
    ride: {
      title: "Ride Booked Successfully 🚗",
      subtitle: "Your ride is on the way.",
    },
    booking: {
      title: "Booking Confirmed ✅",
      subtitle: "Thank you for your booking.",
    },
  };

  const { title, subtitle } = config[type] || config.booking;

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">

        {/* ICON */}
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />

        {/* TITLE */}
        <h1 className="text-2xl font-bold text-gray-800">
          {title}
        </h1>

        <p className="text-gray-600 mt-2">
          {subtitle}
        </p>

        {/* ================= REFERENCE ID (ALWAYS SHOW) ================= */}
        <div className="mt-4 bg-gray-100 rounded-lg py-2 px-4 text-sm">
          <span className="font-medium text-gray-600">Reference ID:</span>
          <span className="ml-2 font-semibold">{id}</span>
        </div>

        {/* ================= RESTAURANT ONLY DETAILS ================= */}
        {type === "restaurant" && (
          <>
            {/* LOADING */}
            {isLoading && (
              <p className="mt-6 text-gray-500">
                Loading order details...
              </p>
            )}

            {/* ERROR */}
            {error && (
              <p className="mt-6 text-red-500">
                Failed to load order details
              </p>
            )}

            {/* ORDER DETAILS */}
            {order && (
              <div className="mt-6 space-y-4 text-left text-sm">

                {/* BASIC INFO */}
                <div className="bg-gray-100 rounded-lg p-3 space-y-1">
                  <p><b>Customer:</b> {order.customerName}</p>
                  <p><b>Restaurant:</b> {order.restaurantName || "-"}</p>
                  <p><b>Status:</b> {order.paymentStatus}</p>
                </div>

                {/* ITEMS */}
                {order.items?.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Order Items</h3>

                    <div className="space-y-2">
                      {order.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex justify-between bg-gray-50 p-2 rounded"
                        >
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-gray-500">
                              ₹{item.price} × {item.qty}
                            </p>
                          </div>

                          <p className="font-semibold">
                            ₹{item.price * item.qty}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TOTAL */}
                <div className="flex justify-between font-bold text-lg border-t pt-3">
                  <span>Total</span>
                  <span>₹{order.totalAmount}</span>
                </div>
              </div>
            )}
          </>
        )}

        {/* ACTION */}
        <Link
          to={redirect}
          className="mt-6 inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
};

export default BookingSuccess;
