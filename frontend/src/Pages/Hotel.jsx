import React, { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Wifi,
  Car,
  Tv,
  Coffee,
  Wind,
  Star,
  MapPin,
} from "lucide-react";
import { Skeleton, Card } from "antd";
import { useNavigate } from "react-router-dom";
import useSWR from "swr";
import { fetcher } from "../utils/fetcher";
import Error from "../components/Shared/Error";

const Hotel = () => {
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const { data, isLoading, error } = useSWR("/hotels", fetcher);
  const hotels = data?.data || [];

  const amenitiesList = [
    { name: "Free Wifi", icon: <Wifi size={14} /> },
    { name: "AC Rooms", icon: <Wind size={14} /> },
    { name: "Parking", icon: <Car size={14} /> },
    { name: "Breakfast", icon: <Coffee size={14} /> },
    { name: "TV", icon: <Tv size={14} /> },
  ];

  const getHotelImage = (hotel) => {
    const img = hotel.images?.[0] || "/hotel-placeholder.jpg";
    return typeof img === "string" ? img : img.url;
  };

  const filteredHotels = hotels.filter((hotel) =>
    hotel.name.toLowerCase().includes(search.toLowerCase())
  );

  if (error) return <Error />;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">

      {/* HEADER */}
      <div className="bg-gradient-to-br from-indigo-700 via-purple-600 to-pink-500 text-white py-16 px-8 md:px-20 shadow-2xl">
        <h1 className="text-4xl font-bold tracking-wide">
          Explore Hotels & Stays
        </h1>
        <p className="text-gray-200 mt-3 text-lg max-w-2xl">
          Premium hotels with top facilities, comfort & best hospitality experience.
        </p>
      </div>

      {/* SEARCH */}
      <div className="px-6 md:px-20 -mt-10">
        <div className="bg-white shadow-xl p-6 rounded-2xl flex flex-col md:flex-row items-center gap-4 border border-gray-100">

          <div className="flex items-center gap-3 bg-gray-100 px-4 py-3 rounded-xl w-full border border-gray-200">
            <Search className="text-gray-500" />
            <input
              type="text"
              placeholder="Search hotel by name..."
              className="bg-transparent outline-none w-full text-gray-700"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-md hover:bg-indigo-700 transition active:scale-95"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={18} />
            Amenities
          </button>
        </div>
      </div>

      {/* FILTERS */}
      {showFilters && (
        <div className="mx-6 md:mx-20 mt-5 bg-white rounded-xl shadow-lg p-6 border border-gray-100 animate__animated animate__fadeIn">
          <h3 className="font-semibold text-gray-700 mb-4 text-lg">
            Popular Amenities
          </h3>

          <div className="flex flex-wrap gap-3">
            {amenitiesList.map((item) => (
              <span
                key={item.name}
                className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium"
              >
                {item.icon}
                {item.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* HOTEL GRID */}
      <div className="px-6 md:px-20 mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">

        {/* Skeleton */}
        {isLoading &&
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="rounded-2xl shadow-xl border overflow-hidden">
              <Skeleton.Image active className="w-full! h-56!" />
              <Skeleton active paragraph={{ rows: 4 }} className="mt-4" />
            </Card>
          ))}

        {/* Hotels */}
        {!isLoading &&
          (filteredHotels.length > 0 ? (
            filteredHotels.map((hotel) => (
              <div
                key={hotel._id}
                onClick={() => navigate(`/hotels/${hotel._id}`)}
                className="bg-white shadow-xl rounded-2xl overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition duration-300 border cursor-pointer"
              >
                <div className="relative">
                  <img
                    src={getHotelImage(hotel)}
                    alt={hotel.name}
                    className="h-56 w-full object-cover"
                  />

                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur flex items-center gap-1 px-3 py-1 rounded-lg text-sm text-indigo-600 font-semibold shadow">
                    <MapPin size={14} />
                    {hotel.location || "India"}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800">
                    {hotel.name}
                  </h3>

                  <div className="flex items-center gap-1 mt-2">
                    {Array.from({ length: Math.round(hotel.rating || 4) }).map(
                      (_, i) => (
                        <Star
                          key={i}
                          size={18}
                          className="text-yellow-400"
                          fill="gold"
                        />
                      )
                    )}
                    <span className="text-sm text-gray-500 ml-2">
                      ({hotel.rating || 4}.0)
                    </span>
                  </div>

                  <p className="text-gray-600 mt-3 line-clamp-2">
                    {hotel.description || "Comfortable stay with premium services."}
                  </p>

                  <button className="mt-6 w-full bg-indigo-600 text-white py-3 rounded-lg shadow-lg hover:bg-indigo-700 transition font-semibold">
                    View Hotel
                  </button>
                </div>
              </div>
            ))
          ) : (
            <h2 className="text-center text-gray-600 col-span-full text-lg">
              No hotels found.
            </h2>
          ))}
      </div>
    </div>
  );
};

export default Hotel;
