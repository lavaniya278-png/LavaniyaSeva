import React from "react";
import useSWR from "swr";
import { fetcher } from "../../utils/fetcher";
import Loader from "../../components/Shared/Loader";
import Error from "../../components/Shared/Error";

import { BedDouble, CalendarDays, IndianRupee } from "lucide-react";

const HotelDashboard = () => {
  const { data, error, isLoading } = useSWR("/hotel-dashboard", fetcher);

  if (isLoading) return <Loader />;
  if (error) return <Error message={error.message} />;

  const stats = data || {
    totalRooms: 0,
    totalBookings: 0,
    revenue: 0,
  };

  return (
    <div className="space-y-8">
      

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        
        {/* Total Rooms */}
        <div className="p-6 bg-white rounded-xl shadow border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm font-medium mb-1">Total Rooms</p>
            <h2 className="text-3xl font-bold text-gray-900">{stats.totalRooms}</h2>
          </div>
          <div className="p-3 bg-indigo-100 rounded-lg">
            <BedDouble className="w-7 h-7 text-indigo-600" />
          </div>
        </div>

        {/* Total Bookings */}
        <div className="p-6 bg-white rounded-xl shadow border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm font-medium mb-1">Total Bookings</p>
            <h2 className="text-3xl font-bold text-gray-900">{stats.totalBookings}</h2>
          </div>
          <div className="p-3 bg-emerald-100 rounded-lg">
            <CalendarDays className="w-7 h-7 text-emerald-600" />
          </div>
        </div>

        {/* Revenue */}
        <div className="p-6 bg-white rounded-xl shadow border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm font-medium mb-1">Revenue</p>
            <h2 className="text-3xl font-bold text-gray-900">
              ₹{stats.revenue.toLocaleString()}
            </h2>
          </div>
          <div className="p-3 bg-yellow-100 rounded-lg">
            <IndianRupee className="w-7 h-7 text-yellow-600" />
          </div>
        </div>

      </div>
    </div>
  );
};

export default HotelDashboard;
