import React, { useState } from "react";
import {
  Search,
  MapPin,
  Star,
  UtensilsCrossed,
} from "lucide-react";

import { Skeleton, Card, Tag } from "antd";
import { useNavigate } from "react-router-dom";
import useSWR from "swr";
import { fetcher } from "../utils/fetcher";
import Error from "../components/Shared/Error";


const Restaurant = () => {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  /* ================= FETCH ================= */
  const { data, isLoading, error } = useSWR("/restaurants/public", fetcher);
  const restaurants = data?.data || [];

  /* ================= FILTER ================= */
  const filteredRestaurants = restaurants.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  if (error) return <Error />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pb-24">

      {/* ================= HERO ================= */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,115,0,0.35),transparent_60%)]" />
        <div className="relative px-6 md:px-20 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
            Discover <span className="text-orange-600">Restaurants</span> Near You
          </h1>
          <p className="text-gray-600 mt-4 text-lg max-w-2xl mx-auto">
            Explore the best places to eat, freshly prepared meals & unforgettable taste.
          </p>

          {/* SEARCH */}
          <div className="mt-8 max-w-xl mx-auto">
            <div className="flex items-center gap-3 bg-white/90 backdrop-blur-md px-5 py-4 rounded-2xl shadow-xl border">
              <Search className="text-gray-400" />
              <input
                type="text"
                placeholder="Search by restaurant name..."
                className="w-full bg-transparent outline-none text-gray-700 font-medium"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ================= GRID ================= */}
      <div className="px-6 md:px-20 mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">

        {/* 🔄 Skeleton */}
        {isLoading &&
          Array.from({ length: 8 }).map((_, i) => (
            <Card
              key={i}
              className="rounded-3xl shadow-lg border overflow-hidden"
            >
              <Skeleton.Image active className="!w-full !h-56" />
              <Skeleton active paragraph={{ rows: 3 }} className="mt-4" />
            </Card>
          ))}

        {/* 🍽️ Restaurants */}
        {!isLoading &&
          (filteredRestaurants.length > 0 ? (
            filteredRestaurants.map((r) => (
              <div
                key={r._id}
                onClick={() => navigate(`/restaurant/${r._id}`)}
                className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer border"
              >
                {/* IMAGE */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={r.images?.[0]?.url || "/restaurant-placeholder.jpg"}
                    alt={r.name}
                    className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />

                  {/* CITY */}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-semibold text-orange-600 shadow">
                    <MapPin size={14} className="inline mr-1" />
                    {r.city}
                  </div>

                  {/* RATING */}
                  {r.rating > 0 && (
                    <div className="absolute top-4 right-4 bg-green-600 text-white px-2 py-1 rounded-lg flex items-center gap-1 text-sm font-semibold shadow">
                      <Star size={14} fill="white" />
                      {r.rating}
                    </div>
                  )}
                </div>

                {/* CONTENT */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition">
                    {r.name}
                  </h3>

                  <p className="text-gray-500 mt-2 line-clamp-2 text-sm">
                    {r.description || "Delicious food, cozy ambience & great service"}
                  </p>

                  <div className="flex justify-between items-center mt-5">
                    <Tag
                      color={r.isOpen ? "green" : "red"}
                      className="rounded-full px-3 py-1 font-semibold"
                    >
                      {r.isOpen ? "Open Now" : "Closed"}
                    </Tag>

                    <button className="flex items-center gap-2 bg-orange-600 text-white px-5 py-2.5 rounded-xl shadow hover:bg-orange-700 transition active:scale-95">
                      <UtensilsCrossed size={16} />
                      View Menu
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <h2 className="text-xl font-semibold text-gray-600">
                No restaurants found
              </h2>
              <p className="text-gray-400 mt-2">
                Try searching with a different name.
              </p>
            </div>
          ))}
      </div>
    </div>
  );
};

export default Restaurant;
