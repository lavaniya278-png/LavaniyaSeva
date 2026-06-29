import React, { useState } from "react";
import { MapPin, ArrowRight, Car, PhoneCall } from "lucide-react";
import useSWR from "swr";
import { fetcher } from "../utils/fetcher";

const Ride = () => {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [rideType, setRideType] = useState("Bike");
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  /** Fetch vehicles (PUBLIC GET) */
  const { data } = useSWR("/ride/vehicles", fetcher);
  const vehicles = data?.vehicles || [];

  /** Ride Type Options — SAME as DB ENUM */
  const rideOptions = ["Bike", "Auto", "Car", "Taxi", "Bus", "Other"];

  /** Filter vehicles by selected type */
  const filteredVehicles = vehicles.filter(
    (v) => v.type?.toLowerCase() === rideType.toLowerCase()
  );

  /** Submit */
  const handleSubmit = () => {
    if (!pickup || !drop) return alert("Enter pickup & drop!");
    if (!selectedVehicle) return alert("Select a vehicle!");

    alert(
      `Ride booked:
${selectedVehicle.model} (${selectedVehicle.number})
${pickup} → ${drop}`
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* TOP BOOKING FORM CONTAINER */}
      <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-lg border border-gray-100 p-8 mt-10">

        {/* HEADER */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto flex items-center justify-center bg-indigo-600 rounded-2xl text-white shadow-md">
            <Car className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold mt-4 text-gray-900">
            Book Your Ride
          </h1>
        </div>

        {/* PICKUP */}
        <div className="mb-5">
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Pickup Location
          </label>
          <div className="relative">
            <MapPin className="w-5 h-5 text-indigo-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter pickup location"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
            />
          </div>
        </div>

        {/* DROP */}
        <div className="mb-8">
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Drop Location
          </label>
          <div className="relative">
            <MapPin className="w-5 h-5 text-pink-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-pink-500"
              placeholder="Enter drop location"
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
            />
          </div>
        </div>

        {/* RIDE TYPE */}
        <div className="mb-8">
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Select Ride Type
          </label>

          <div className="grid grid-cols-3 gap-2">
            {rideOptions.map((type) => (
              <button
                key={type}
                onClick={() => {
                  setRideType(type);
                  setSelectedVehicle(null);
                }}
                className={`py-2 text-sm rounded-xl border transition ${rideType === type
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold"
                    : "border-gray-200 text-gray-600"
                  }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={handleSubmit}
          className="w-full py-4 bg-indigo-600 text-white rounded-xl font-semibold shadow hover:bg-indigo-500 transition"
        >
          Book Ride
          <ArrowRight className="inline-block ml-2 w-5 h-5" />
        </button>
      </div>


      {/* ============================================
          🚘 VEHICLES SECTION OUTSIDE FORM
      ============================================ */}
      <div className="max-w-xl mx-auto mt-12 mb-20">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Available Vehicles ({filteredVehicles.length})
        </h2>

        {filteredVehicles.length === 0 && (
          <p className="text-sm text-gray-500">
            No vehicles available for this ride type.
          </p>
        )}

        <div className="space-y-4">
          {filteredVehicles.map((v) => (
            <div
              key={v._id}
              className={`flex items-center gap-4 p-4 border rounded-xl bg-white shadow-sm cursor-pointer transition ${selectedVehicle?._id === v._id
                  ? "border-indigo-600 bg-indigo-50"
                  : "hover:bg-gray-50"
                }`}
              onClick={() => setSelectedVehicle(v)}
            >
              <img
                src={v.image_url || "/Avatar.avif"}
                alt=""
                className="w-16 h-16 rounded-xl object-cover"
              />

              <div className="flex-1">
                <p className="font-semibold text-gray-900">
                  {v.model || v.type}
                </p>
                <p className="text-xs text-gray-500">{v.number}</p>
                <p className="text-xs text-gray-500">
                  Driver: {v.owner?.fullName}
                </p>
              </div>

              {v.owner?.phone && (
                <a
                  href={`tel:${v.owner.phone}`}
                  className="px-3 py-2 bg-green-600 text-white rounded-lg shadow"
                >
                  <PhoneCall className="w-5 h-5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Ride;
