import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, User, Loader } from "lucide-react";
import api from "../utils/api";
import { toast } from "react-toastify";

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  // 🔥 Single change handler for all fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    // 👉 Phone number special handling
    if (name === "phone") {
      // Allow only digits
      const digitsOnly = value.replace(/\D/g, "");

      // Max 10 digits
      if (digitsOnly.length <= 10) {
        setForm({ ...form, phone: digitsOnly });
      }
      return;
    }

    setForm({ ...form, [name]: value });
  };

  // 🔥 Submit function
  const handleSubmit = async () => {
    setIsLoading(true);

    // Required checks
    if (!form.name || !form.email || !form.phone || !form.message) {
      setIsLoading(false);
      return toast.error("All fields are required!");
    }

    // Phone validation (10 digits only)
    if (form.phone.length !== 10) {
      setIsLoading(false);
      return toast.error("Phone number must be 10 digits!");
    }

    // Indian mobile validation (starts from 6-9)
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setIsLoading(false);
      return toast.error("Enter a valid Indian mobile number!");
    }

    try {
      const { data } = await api.post("/contact", form);

      if (data.success) {
        toast.success("Message sent successfully!");
        setForm({ name: "", email: "", phone: "", message: "" });
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Failed to send message");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-20 font-sans">

      {/* HEADER */}
      <div className="container mx-auto px-6 text-center max-w-2xl mb-16">
        <div className="w-16 h-16 mx-auto bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center text-white shadow-lg mb-6">
          <Mail className="w-8 h-8" />
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          Contact Us
        </h1>

        <p className="text-gray-600 text-lg">
          Have a question or need help? Fill the form and our team will reach out shortly.
        </p>
      </div>

      {/* CONTACT FORM */}
      <div className="container mx-auto px-6 max-w-lg bg-white rounded-3xl shadow-xl border border-indigo-100 p-8">
        <div className="space-y-6">

          {/* NAME */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-indigo-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter your name"
              />
            </div>
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-purple-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter your email"
              />
            </div>
          </div>

          {/* PHONE */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Your Phone
            </label>
            <div className="relative">
              <Phone className="w-5 h-5 text-green-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          {/* MESSAGE */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Message
            </label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              rows="4"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
              placeholder="How can we help?"
            />
          </div>

          {/* SUBMIT */}
          <button
            className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white font-semibold rounded-xl shadow-md hover:opacity-90 transition disabled:opacity-70 disabled:cursor-not-allowed"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader className="w-5 h-5 animate-spin" />
                <span>Sending...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span>Send Message</span>
                <Send className="w-5 h-5" />
              </div>
            )}
          </button>

        </div>
      </div>

      {/* CONTACT INFO */}
      <div className="container mx-auto px-6 max-w-4xl mt-16 grid sm:grid-cols-3 gap-8">
        <div className="bg-white border border-indigo-50 rounded-xl p-6 shadow-sm">
          <Phone className="w-5 h-5 text-indigo-500 mb-2" />
          <p className="font-semibold text-gray-800">Call Us</p>
          <p className="text-sm text-gray-500 mt-1">+91 9876543210</p>
        </div>

        <div className="bg-white border border-indigo-50 rounded-xl p-6 shadow-sm">
          <Mail className="w-5 h-5 text-purple-500 mb-2" />
          <p className="font-semibold text-gray-800">Email Us</p>
          <p className="text-sm text-gray-500 mt-1">support@lavaniyaseva.com</p>
        </div>

        <div className="bg-white border border-indigo-50 rounded-xl p-6 shadow-sm">
          <MapPin className="w-5 h-5 text-pink-500 mb-2" />
          <p className="font-semibold text-gray-800">Visit Us</p>
          <p className="text-sm text-gray-500 mt-1">Karauli, Rajasthan, India</p>
        </div>
      </div>

    </div>
  );
};

export default Contact;
