import React, { useState, useMemo } from "react";
import useSWR from "swr";
import { fetcher } from "../../utils/fetcher";
import Error from "../../components/Shared/Error";
import Loader from "../../components/Shared/Loader";

import {
  Search,
  Filter,
  Calendar,
  Hotel,
  Bed,
  ArrowUpDown,
  Trash2,
} from "lucide-react";

const statusClasses = {
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
  reserved: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-gray-100 text-gray-700 border-gray-300",
};

const paymentClasses = {
  online: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  "pay at hotel": "bg-blue-50 text-blue-700 border border-blue-200",
};

const Bookings = () => {
  const { data, isLoading, error, mutate } = useSWR("/room-booking", fetcher);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("checkIn");
  const [sortOrder, setSortOrder] = useState("desc");



  const bookings = data?.bookings || [];

  /** -----------------------
   * Mark completed stays
   ------------------------ */
  const enrichedBookings = bookings.map((b) => {
    const today = new Date();
    const checkOut = new Date(b.checkOut);

    let status = b.status;

    if (checkOut < today) {
      status = "completed";
    }

    return { ...b, status };
  });

  /** -----------------------
   * Filtering + Searching
   ------------------------ */
  const filtered = enrichedBookings.filter((b) => {
    const s = searchTerm.toLowerCase();

    const matchesSearch =
      b?.user?.fullName?.toLowerCase().includes(s) ||
      b?.hotelId?.name?.toLowerCase().includes(s) ||
      b?.roomId?.roomType?.toLowerCase().includes(s);

    const matchesStatus = statusFilter === "all" || b.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  /** -----------------------
   * Sorting
   ------------------------ */
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const A = a[sortField];
      const B = b[sortField];

      if (!A || !B) return 0;

      if (sortField.includes("check")) {
        return sortOrder === "asc"
          ? new Date(A) - new Date(B)
          : new Date(B) - new Date(A);
      }

      return sortOrder === "asc"
        ? String(A).localeCompare(String(B))
        : String(B).localeCompare(String(A));
    });
  }, [filtered, sortField, sortOrder]);

  /** -----------------------
   * Delete Booking
   ------------------------ */
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booking?")) return;

    try {
      await fetch(`/room-booking/${id}`, {
        method: "DELETE",
      });
      mutate(); // refresh data
    } catch (err) {
      console.error(err);
      alert("Failed to delete booking.");
    }
  };

    if (isLoading) return <Loader />;
  if (error) return <Error message={error.message} />;

   if (sorted.length === 0) {
    return (
      <div className="p-10 text-center text-gray-500">
        No bookings found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search + Filters */}
      <div className="bg-white border rounded-xl shadow-sm p-4 flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search customer, hotel or room..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 border rounded-lg outline-none focus:ring-blue-500"
          />
        </div>

        <div className="relative w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 border rounded-lg cursor-pointer outline-none focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="reserved">Reserved</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Sorting */}
        <button
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          className="flex items-center gap-2 px-4 py-2 border rounded-lg"
        >
          <ArrowUpDown className="w-4" />
          Sort
        </button>
      </div>

      {/* Bookings List */}
      <div className="overflow-x-auto bg-white border rounded-xl shadow-sm">
        <table className="min-w-full divide-y">
          <thead className="bg-gray-50">
            <tr>
              {["Customer", "Hotel", "Room", "Dates", "Status", "Payment", ""].map(
                (h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>

          <tbody className="divide-y">
            {sorted.map((b) => {
              const inD = new Date(b.checkIn);
              const outD = new Date(b.checkOut);

              return (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium">
                    {b.user?.fullName}
                  </td>

                  <td className="px-6 py-4 text-sm">
                    <Hotel className="inline w-4" /> {b.hotelId?.name}
                  </td>

                  <td className="px-6 py-4 text-sm">
                    <Bed className="inline w-4" /> {b.roomId?.roomType}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {inD.toLocaleDateString()} → {outD.toLocaleDateString()}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        statusClasses[b.status]
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        paymentClasses[b.paymentMethod]
                      }`}
                    >
                      {b.paymentMethod}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(b._id)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-5" />
                    </button>
                  </td>
                </tr>
              );
            })}

            {sorted.length === 0 && (
              <tr>
                <td colSpan="7" className="p-10 text-center text-gray-500">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Bookings;
