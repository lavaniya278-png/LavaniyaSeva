import React, { useState } from "react";
import api from "../utils/api";
import { useNavigate, useParams } from "react-router-dom";
import { Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "react-toastify";

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      await api.post(`/auth/reset-password/${token}`, {
        newPassword: password,
      });

      toast.success("Password reset successful 🎉");

      navigate("/login");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to reset password ❌"
      );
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
            alt="Reset Password"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* RIGHT FORM */}
        <div className="p-8 lg:p-12 flex items-center">
          <div className="max-w-md w-full mx-auto">

            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Reset Password
            </h2>
            <p className="text-gray-600 mb-6">
              Set a new password for your account
            </p>

            <form onSubmit={submit} className="space-y-5">
               {/* PASSWORD INPUT WITH EYE */}
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock className="w-5 h-5" />
                </div>

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New Password"
                  className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl
                             focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>

              <button
                disabled={loading}
                className="w-full py-4 bg-linear-to-r from-indigo-600 to-purple-600
                           text-white rounded-xl font-semibold text-lg shadow-lg"
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </form>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ResetPassword;
