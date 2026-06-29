import React, { useState } from "react";
import api from "../utils/api";
import { toast } from "react-toastify";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    if (!email) {
      return toast.error("Please enter your email");
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/forgot-password", { email });

      toast.success(res.data.message || "Reset link sent to your email 📩");
      setEmail("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">

        {/* LEFT IMAGE */}
        <div className="relative min-h-[400px] lg:min-h-full">
          <img
            src="/LavaniyaSevaAuthImage.jpg"
            alt="Forgot Password"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* RIGHT CONTENT */}
        <div className="p-8 lg:p-12 flex items-center">
          <div className="max-w-md w-full mx-auto">

            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Forgot Password
            </h2>
            <p className="text-gray-600 mb-6">
              Enter your registered email to receive a reset link
            </p>

            <form onSubmit={submit} className="space-y-5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl
                           focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none"
                required
              />

              <button
                disabled={loading}
                className="w-full py-4 bg-linear-to-r from-indigo-600 to-purple-600
                           text-white rounded-xl font-semibold text-lg shadow-lg"
              >
                {loading ? "Sending link..." : "Send Reset Link"}
              </button>
            </form>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;
