import React from "react";
import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";

const NotFound = () => {
  return (
    <div className="flex items-center justify-center h-screen bg-linear-to-br from-gray-100 to-gray-200 px-6">
      
      <div className="text-center animate__animated animate__fadeIn">
        
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-white p-6 rounded-full shadow-lg">
            <SearchX className="w-16 h-16 text-indigo-600" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-7xl font-extrabold text-gray-800 tracking-tight">
          404
        </h1>

        {/* Subtitle */}
        <h2 className="text-2xl font-semibold text-gray-600 mt-3">
          Page Not Found
        </h2>

        {/* Description */}
        <p className="text-gray-500 mt-2 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Button */}
        <Link
          to="/"
          className="mt-6 inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all duration-300 active:scale-95"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
