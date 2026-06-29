import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import { useParams } from "react-router-dom";
import { Star, MapPin } from "lucide-react";
import { Skeleton, message, Button, Modal, Input } from "antd";

const HotelDetails = () => {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    fetchHotelDetails();
  }, [id]);

  const fetchHotelDetails = async () => {
    try {
      const res = await api.get(`/hotels/${id}`);
      setHotel(res.data.data);
    } catch (err) {
      console.error("Error loading hotel:", err);
      message.error("Unable to load hotel details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 md:p-16">
        <Skeleton.Image active className="w-full h-72 mb-6" />
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="py-28 text-center text-gray-600 text-xl">
        ❌ Hotel Not Found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Image Banner */}
      <div className="w-full h-72 md:h-96 overflow-hidden">
        <img
          src={
            (() => {
              const first = hotel.images?.[0];
              return typeof first === "string" ? first : first?.url || "/hotel-placeholder-image.jpg";
            })()
          }
          className="w-full h-full object-cover"
          alt="hotel"
        />
      </div>

      <div className="p-6 md:px-20 mt-8">
        {/* Title + Rating */}
        <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {hotel.name}
            </h1>

            <p className="text-gray-500 flex items-center gap-2 text-sm mt-1">
              <MapPin size={18} /> {hotel.location}, {hotel.city}
            </p>

            <div className="flex items-center gap-1 mt-2">
              {Array.from({ length: hotel.rating || 4 }).map((_, i) => (
                <Star key={i} size={20} className="text-yellow-400" fill="gold" />
              ))}
            </div>
          </div>

          {/* CTA Button */}
          <Button
            type="primary"
            size="large"
            className="mt-4 md:mt-0 bg-indigo-600"
            onClick={() => setBookingOpen(true)}
          >
            Book Now
          </Button>
        </div>

        {/* Description */}
        <p className="mt-6 text-gray-700 text-lg leading-7">
          {hotel.description}
        </p>

        {/* Facilities */}
        {hotel.facilities?.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-3">Facilities</h2>

            <div className="flex flex-wrap gap-3">
              {hotel.facilities.map((item, index) => (
                <div
                  key={index}
                  className="px-4 py-2 bg-white border rounded-lg shadow-sm text-gray-700"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rooms */}
        {hotel.rooms?.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-3">Available Rooms</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hotel.rooms.map((room, index) => (
                <div
                  key={index}
                  className="bg-white p-5 rounded-xl shadow-md border"
                >
                  <h3 className="font-bold text-lg">{room.roomType}</h3>
                  <p className="text-gray-600 mt-1">
                    Capacity: {room.capacity} • Price: ₹{room.price}
                  </p>

                  <Button
                    type="primary"
                    className="mt-4 bg-indigo-600"
                    onClick={() => setBookingOpen(true)}
                  >
                    Book Room
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <Modal
        open={bookingOpen}
        title="Book Your Stay"
        onCancel={() => setBookingOpen(false)}
        footer={null}
      >
        <Input
          placeholder="Enter your full name"
          size="large"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />

        <Button
          type="primary"
          size="large"
          className="w-full mt-4 bg-indigo-600"
          onClick={() => {
            message.success("Booking request sent!");
            setBookingOpen(false);
          }}
        >
          Confirm Booking
        </Button>
      </Modal>
    </div>
  );
};

export default HotelDetails;
