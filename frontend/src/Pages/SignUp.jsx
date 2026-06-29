import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  UserCircle,
  Utensils,
  Car,
  Building2,
  ChefHat,
  UserCog,
  AlertCircle,
} from "lucide-react";

import api from "../utils/api";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext";

import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/bootstrap.css";
import "animate.css";

const Signup = () => {
  const navigate = useNavigate();
  const { saveAuthData } = useAuth();

  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "user",
  });

  const [errors, setErrors] = useState({});

  /* ===================== */
  /* HANDLE CHANGE */
  /* ===================== */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  /* ===================== */
  /* VALIDATION */
  /* ===================== */
  const validateForm = () => {
    const newErrors = {};

    const cleanPhone = phone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.phone = "Valid mobile number is required";
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password =
        "Min 8 chars, uppercase, lowercase, number & special character required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ===================== */
  /* SUBMIT */
  /* ===================== */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const phoneNumber = phone.replace(/\D/g, "").slice(-10);

    try {
      setLoading(true);

      const res = await api.post("/auth/signup", {
        ...formData,
        phone: phoneNumber,
      });

      toast.success("Account created successfully");
      saveAuthData(res.data.user, res.data.accessToken);
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  /* ===================== */
  /* ROLES */
  /* ===================== */
  const roleOptions = [
    { value: "user", label: "Customer", icon: UserCircle },
    { value: "tiffin_provider", label: "Tiffin Provider", icon: ChefHat },
    { value: "restaurant_owner", label: "Restaurant Owner", icon: Utensils },
    { value: "vehicle_owner", label: "Vehicle Owner", icon: Car },
    { value: "hotel_owner", label: "Hotel Owner", icon: Building2 }
    
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-linear-to-br from-indigo-50 via-white to-purple-50">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden animate__animated animate__fadeIn">

        {/* LEFT IMAGE */}
        <div className="relative h-[380px] lg:h-full">
          <img
            src="/LavaniyaSevaAuthImage.jpg"
            alt="LavaniyaSeva"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-indigo-900/60 to-transparent" />
          <div className="absolute bottom-8 left-8 text-white">
            <h2 className="text-3xl font-bold mb-2">Join LavaniyaSeva</h2>
            <p className="text-indigo-100">
              Your all-in-one local services platform
            </p>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="p-8 lg:p-12 flex items-center">
          <div className="w-full max-w-md mx-auto">
            <h2 className="text-3xl font-extrabold text-center mb-6">
              Create Account
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* PHONE */}
              <div>
                <PhoneInput
                  country="in"
                  value={phone}
                  onChange={setPhone}
                  enableSearch
                  inputStyle={{
                    width: "100%",
                    height: "52px",
                    borderRadius: "14px",
                    border: errors.phone
                      ? "2px solid #ef4444"
                      : "2px solid #e5e7eb",
                  }}
                />
                {errors.phone && (
                  <p className="text-red-600 text-sm mt-1 flex gap-1">
                    <AlertCircle size={14} /> {errors.phone}
                  </p>
                )}
              </div>

              {/* FULL NAME */}
              <input
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full p-3 border-2 rounded-xl"
              />
              {errors.fullName && (
                <p className="text-red-600 text-sm">{errors.fullName}</p>
              )}

              {/* EMAIL */}
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="w-full p-3 border-2 rounded-xl"
              />
              {errors.email && (
                <p className="text-red-600 text-sm">{errors.email}</p>
              )}

              {/* PASSWORD */}
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  className="w-full p-3 border-2 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-600 text-sm">{errors.password}</p>
              )}

              {/* ROLES */}
              <div className="grid grid-cols-2 gap-3">
                {roleOptions.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <label
                      key={opt.value}
                      className={`border-2 rounded-xl p-4 cursor-pointer flex flex-col items-center gap-2 ${
                        formData.role === opt.value
                          ? "border-indigo-600 bg-indigo-50"
                          : "border-gray-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={opt.value}
                        checked={formData.role === opt.value}
                        onChange={handleChange}
                        className="hidden"
                      />
                      <Icon className="w-6 h-6" />
                      <span className="text-sm">{opt.label}</span>
                    </label>
                  );
                })}
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-linear-to-r from-indigo-600 to-violet-600 text-white rounded-2xl font-semibold"
              >
                {loading ? "Creating..." : "Create Account"}
              </button>

              <p className="text-center text-sm">
                Already have an account?{" "}
                <Link to="/login" className="text-indigo-600 font-semibold">
                  Login here
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
