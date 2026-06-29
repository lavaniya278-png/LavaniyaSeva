import React, { useState } from "react";
import {
  MapPin, Star, Users, Bed, IndianRupee, Wifi,
  Coffee, Car, Dumbbell, UtensilsCrossed, Wind,
  Check, ChevronLeft, ChevronRight, X, Calendar,
  Clock, Phone, Mail, Share2, Heart, ZoomIn
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import ImageGallery from "../components/ImageGallery";
import useSWR from "swr";
import { fetcher } from "../utils/fetcher";
import ShareButton from "../components/Shared/ShareButton";




//  FACILITY ICONS

const getFacilityIcon = (name) => {
  const map = {
    wifi: Wifi,
    parking: Car,
    gym: Dumbbell,
    restaurant: UtensilsCrossed,
    breakfast: Coffee,
    ac: Wind,
  };
  const key = name.toLowerCase().replace(/\s+/g, "");
  const Icon = map[key] || Check;
  return <Icon size={20} className="text-indigo-600" />;
};

//  ROOM CARD COMPONENT

const RoomCard = ({ room }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const img = room.images?.[0]?.url || "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800";
  const navigate = useNavigate();


  return (
    <div className="mb-6 border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 bg-white"
      onClick={() => navigate(`/hotels/${room.hotelId}/rooms/${room._id}`)}
    >
      <div className="flex flex-col md:flex-row">

        {/* Room Image */}
        <div className="md:w-80 h-56 md:h-auto relative overflow-hidden group">
          <img
            src={img}
            alt={room.roomType}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold text-indigo-600">
            {room.totalRooms} Available
          </div>
        </div>

        {/* Room Info */}
        <div className="flex-1 p-6">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-2xl font-bold text-gray-900">{room.roomType}</h3>
            <button className="text-gray-400 hover:text-red-500 transition">
              <Heart size={24} />
            </button>
          </div>

          {room.description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{room.description}</p>
          )}

          <div className="flex flex-wrap gap-6 mb-4">
            <div className="flex items-center gap-2 text-gray-700">
              <div className="bg-indigo-50 p-2 rounded-lg">
                <Users size={18} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Capacity</p>
                <p className="font-semibold">{room.capacity} Guests</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <div className="bg-indigo-50 p-2 rounded-lg">
                <Bed size={18} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Rooms</p>
                <p className="font-semibold">{room.totalRooms} Available</p>
              </div>
            </div>
          </div>

          {/* Amenities */}
          {room.amenities?.length > 0 && (
            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {(isExpanded ? room.amenities : room.amenities.slice(0, 4)).map((a, i) => (
                  <span
                    key={i}
                    className="text-xs bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 px-3 py-1.5 rounded-full font-medium border border-indigo-100"
                  >
                    {a}
                  </span>
                ))}
                {room.amenities.length > 4 && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    {isExpanded ? 'Show less' : `+${room.amenities.length - 4} more`}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Price & CTA */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div>
              <p className="text-xs text-gray-500 mb-1">Starting from</p>
              <div className="flex items-center gap-1">
                <IndianRupee size={24} className="text-indigo-600" />
                <span className="text-3xl font-bold text-gray-900">
                  {room.price.toLocaleString()}
                </span>
                <span className="text-gray-500 text-sm">/night</span>
              </div>
            </div>

            <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 font-semibold">
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

//  MAIN HOTEL DETAIL COMPONENT

const HotelDetail = () => {

  const [openDrawer, setOpenDrawer] = useState(false);
  const { id } = useParams();
  const { data, error, isLoading } = useSWR(`/hotels/${id}`, fetcher, {
    revalidateOnFocus: true,
    revalidateIfStale: true,
    revalidateOnReconnect: true,
  });


  const hotel = data?.data?.hotel;
  const rooms = data?.data?.rooms || [];

  const handleShare = async () => {
    // const shareData = {
    //   title: hotel?.name,
    //   text: `Check out this hotel: ${hotel?.name} located at ${hotel?.location}, ${hotel?.city}.`,
    //   url: window.location.href,
    // };

    // try {
    //   if (navigator.share) {
    //     await navigator.share(shareData);
    //   } else {
    //     await navigator.clipboard.writeText(window.location.href);
    //     alert("Link copied to clipboard!");
    //   }
    // } catch (err) {
    //   console.error("Error sharing:", err);
    // }

    return <ShareButton />
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <p className="text-xl text-gray-700 font-medium animate-pulse">Loading your perfect stay...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-800 mb-2">
            Something went wrong
          </p>
          <p className="text-gray-600">
            {error?.response?.data?.message || error?.message ||
              "Something went wrong"
            }
          </p>
        </div>
      </div>
    );
  }


  if (!hotel) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-800 mb-2">Hotel Not Found</p>
          <p className="text-gray-600">The hotel you're looking for doesn't exist</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-linear-to-br from-gray-50 via-white to-indigo-50 min-h-screen">

      {/* FLOATING HEADER */}
      <div className="bg-white/80 backdrop-blur-xl shadow-lg sticky top-18 z-40 py-5 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{hotel.name}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="flex items-center gap-2 text-gray-700">
                  <MapPin size={18} className="text-indigo-600" />
                  {hotel.location}, {hotel.city}
                </span>

                {hotel.rating > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {Array.from({ length: hotel.rating }).map((_, i) => (
                        <Star key={i} size={18} className="text-yellow-400" fill="currentColor" />
                      ))}
                    </div>
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-semibold">
                      {hotel.rating}.0 Star
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex">
              <ShareButton
                title={hotel?.name}
                text={`Check out this hotel: ${hotel?.name} located at ${hotel?.location}, ${hotel?.city}.`}
                url={window.location.href}
              >
                <div
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                  aria-label="Share"
                >
                  <Share2 size={20} className="text-gray-600" />
                </div>
              </ShareButton>


            </div>
          </div>
        </div>
      </div>

      {/* PAGE CONTENT */}
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-12">

        {/* IMAGE GALLERY */}
        {hotel.images?.length > 0 && (
          <div className="animate-fade-in">
            <ImageGallery images={hotel.images} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT – MAIN CONTENT */}
          <div className="lg:col-span-2 space-y-8">

            {/* ABOUT */}
            <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-md transition-shadow border border-gray-100">
              <h2 className="text-3xl font-bold mb-4 text-gray-900">About this property</h2>
              <p className="text-gray-700 leading-relaxed text-lg">{hotel.description}</p>
            </div>

            {/* FACILITIES */}
            {hotel.facilities?.length > 0 && (
              <div className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-md transition-shadow border border-gray-100">
                <h2 className="text-3xl font-bold mb-6 text-gray-900">Amenities & Services</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {hotel.facilities.map((f, i) => (
                    <div key={i} className="flex items-center gap-3 p-4 bg-linear-to-br from-indigo-50 to-purple-50 rounded-xl hover:scale-105 transition-transform border border-indigo-100">
                      <div className="bg-white p-2 rounded-lg shadow-sm">
                        {getFacilityIcon(f)}
                      </div>
                      <span className="font-medium text-gray-800">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ROOMS */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-3xl font-bold mb-8 text-gray-900">Available Rooms</h2>

              {rooms.length === 0 ? (
                <div className="text-center py-16">
                  <Bed size={64} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No rooms available right now</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {rooms.map((room) => (
                    <RoomCard key={room._id} room={room} />
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT – STICKY BOOKING CARD */}
          {/* <aside className="lg:sticky lg:top-32 h-fit">
            <div className="bg-linear-to-br from-indigo-600 to-purple-600 rounded-3xl shadow-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-6">Book Your Stay</h3>

              <div className="space-y-5 mb-6">
                <div className="flex items-start gap-4">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">Prime Location</p>
                    <p className="text-indigo-100 text-sm">{hotel.location}, {hotel.city}</p>
                  </div>
                </div>

                {hotel.rating > 0 && (
                  <div className="flex items-start gap-4">
                    <div className="bg-white/20 p-3 rounded-xl">
                      <Star size={24} fill="currentColor" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg">{hotel.rating} Star Property</p>
                      <p className="text-indigo-100 text-sm">Luxury & comfort guaranteed</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <Bed size={24} />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{rooms.length} Room Types</p>
                    <p className="text-indigo-100 text-sm">Find your perfect room</p>
                  </div>
                </div>
              </div>

              <button className="w-full py-4 bg-white text-indigo-600 font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 text-lg"
                onClick={() => setOpenDrawer(true)}
              >
                Check Availability
              </button>

              <div className="mt-6 pt-6 border-t border-white/20 space-y-3 text-sm">
                <div className="flex items-center gap-3 text-indigo-100">
                  <Phone size={16} />
                  <span>24/7 Customer Support</span>
                </div>
                <div className="flex items-center gap-3 text-indigo-100">
                  <Clock size={16} />
                  <span>Instant Confirmation</span>
                </div>
                <div className="flex items-center gap-3 text-indigo-100">
                  <Check size={16} />
                  <span>Best Price Guarantee</span>
                </div>
              </div>
            </div>
          </aside> */}

        </div>
      </div>

      {openDrawer && (
        <div className="fixed inset-0 z-50 flex">

          {/* BACKDROP */}
          <div
            className="flex-1 bg-black/40 backdrop-blur-sm animate-fadeIn"
            onClick={() => setOpenDrawer(false)}
          />

          {/* DRAWER PANEL */}
          <div className="w-[90%] sm:w-[420px] bg-white h-full shadow-2xl p-6 overflow-y-auto 
                    animate-slideLeft border-l border-gray-200">

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Check Availability</h2>
              <button
                onClick={() => setOpenDrawer(false)}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <X size={24} className="text-gray-700" />
              </button>
            </div>

            {/* FORM */}
            <div className="space-y-5">

              {/* Check-in */}
              <div>
                <label className="text-gray-700 font-medium">Check-in</label>
                <input
                  type="date"
                  className="w-full px-4 py-3 mt-1 border rounded-xl outline-none 
                       focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Check-out */}
              <div>
                <label className="text-gray-700 font-medium">Check-out</label>
                <input
                  type="date"
                  className="w-full px-4 py-3 mt-1 border rounded-xl outline-none 
                      focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Guests */}
              <div>
                <label className="text-gray-700 font-medium">Guests</label>
                <select
                  className="w-full px-4 py-3 mt-1 border rounded-xl outline-none 
                       focus:ring-2 focus:ring-indigo-500"
                >
                  {[1, 2, 3, 4, 5, 6].map(n => (
                    <option key={n}>{n} Guest{n > 1 ? "s" : ""}</option>
                  ))}
                </select>
              </div>

              {/* Rooms */}
              <div>
                <label className="text-gray-700 font-medium">Rooms</label>
                <select
                  className="w-full px-4 py-3 mt-1 border rounded-xl outline-none 
                       focus:ring-2 focus:ring-indigo-500"
                >
                  {[1, 2, 3, 4].map(n => (
                    <option key={n}>{n} Room{n > 1 ? "s" : ""}</option>
                  ))}
                </select>
              </div>

              {/* Button */}
              <button
                className="w-full py-4 bg-linear-to-r from-indigo-600 to-purple-600 
                     text-white rounded-xl font-semibold shadow-lg 
                     hover:scale-105 active:scale-95 transition-all"
              >
                Check Now
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelDetail;