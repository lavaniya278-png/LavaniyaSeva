import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff
} from "lucide-react";
import api from "../utils/api";
import { useAuth } from "../contexts/AuthContext";


const Login = () => {
  const [formData, setFormData] = useState({
    emailOrPhone: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { saveAuthData } = useAuth();
  const [searchParams] = useSearchParams();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };
  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const payload = {
        emailOrPhone: formData.emailOrPhone,
        password: formData.password
      };

      const res = await api.post("/auth/login", payload);

      const loggedUser = res.data.user;

      saveAuthData(loggedUser, res.data.accessToken);



      // ⬇️ 2️⃣ ROLE BASED REDIRECTS MUST HAVE return
      if (loggedUser.role === "hotel_owner") {
        return navigate("/hotel/dashboard", { replace: true });
      }

      if (loggedUser.role === "vehicle_owner") {
        return navigate("/vehicle/dashboard", { replace: true });
      }
      if (loggedUser.role === "admin") {
        return navigate("/admin/dashboard", { replace: true });
      }
      if (loggedUser.role === "restaurant_owner") {
        return navigate("/restaurant/dashboard", { replace: true });
      }
      if (loggedUser.role === "tiffin_provider") {
        return navigate("/tiffin/dashboard", { replace: true });
      }


      // ⬇️ 3️⃣ DEFAULT USER REDIRECT
      return navigate("/", { replace: true });

    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden animate__animated animate__fadeIn">

      {/* LIGHT GRADIENT EFFECTS */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl animate-pulse"></div>
      </div>

      {/* MAIN WRAPPER */}
      <div className="w-full max-w-6xl relative z-10 animate__animated animate__fadeInUp">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* LEFT IMAGE - NO OVERLAY, WITH ANIMATION */}
          <div className="relative min-h-[400px] lg:min-h-full animate__animated animate__zoomIn">
            <img
              src="/LavaniyaSevaAuthImage.jpg"
              className="absolute inset-0 w-full h-full object-cover"
              alt="LavaniyaSeva Services"
            />
          </div>

          {/* RIGHT FORM - SLIDE-IN ANIMATION */}
          <div className="p-8 lg:p-12 bg-white animate__animated animate__fadeInRight">
            <div className="max-w-md mx-auto">

              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome Back
              </h2>
              <p className="text-gray-600 mb-6">
                Login to continue on LavaniyaSeva
              </p>

              {/* ERROR */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm animate__animated animate__shakeX">
                  {error}
                </div>
              )}

              <div className="space-y-5">

                {/* Email / Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email or Phone
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input
                      name="emailOrPhone"
                      value={formData.emailOrPhone}
                      onChange={handleChange}
                      placeholder="Enter email or phone"
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl 
                                 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 
                                 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-12 py-3.5 border-2 border-gray-200 rounded-xl 
                                 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 
                                 transition-all outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <Link
                    to="/forgot-password"
                    className="text-sm text-indigo-600 font-medium hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* SUBMIT BTN */}
                <button
                  onClick={submit}
                  disabled={loading}
                  className="w-full py-4 bg-linear-to-r from-indigo-600 to-purple-600 
                             text-white rounded-xl font-semibold text-lg shadow-lg
                             hover:scale-[1.02] active:scale-[0.98] transition-all
                             flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Logging in...
                    </>
                  ) : (
                    <>
                      Login
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>

                <p className="text-center text-gray-600 pt-3">
                  Don't have an account?{" "}
                  <Link
                    to="/signup"
                    className="text-indigo-600 font-semibold hover:underline"
                  >
                    Sign Up
                  </Link>
                </p>

              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
