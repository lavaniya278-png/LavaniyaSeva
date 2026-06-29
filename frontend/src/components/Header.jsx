import { useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  User,
  LogOut,
  Home,
  Building2,
  Car,
  Utensils,
  Soup,
  ChevronDown,
  Bell,
  Search,
  Settings,
  Heart,
  Clock,
  Sparkles,
  Info,
  Phone
} from "lucide-react";

import { useAuth } from "../contexts/AuthContext";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();

  const closeTimeoutRef = useRef(null);

  const handleLogOut = () => {
    logout();
  };

  const navLinks = [
    { name: "Home", path: "/", icon: Home },
    { name: "About", path: "/about", icon: Info },
    { name: "Contact", path: "/contact", icon: Phone },
  ];

  const serviceLinks = [
    {
      name: "Hotels",
      path: "/hotels",
      icon: Building2,
      description: "Premium stays & accommodations",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      name: "Ride Booking",
      path: "/ride",
      icon: Car,
      description: "Safe & comfortable rides",
      gradient: "from-green-500 via-emerald-500 to-teal-500"
    },

    {
      name: "Restaurants",
      path: "/restaurants",
      icon: Utensils,
      description: "Dine at top restaurants",
      gradient: "from-orange-500 to-yellow-500"
    },
    {
      name: "Tiffin Service",
      path: "/tiffin",
      icon: Soup,
      description: "Home-cooked daily meals",
      gradient: "from-purple-500 to-pink-500"
    },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg shadow-sm">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-between h-20">

            {/* LOGO */}
            <Link to="/" className="flex items-center gap-3">
              <div className="relative min-w-28 h-20 flex items-center justify-center">
                <img src="/mayyourjourneyLogo.png" alt="May Your Journey" className="w-full h-full object-cover" />
              </div>

              <div className="hidden sm:block">
                <div className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-violet-500 to-fuchsia-500">
                  May Your Journey
                </div>
                <div className="text-xs text-gray-500 font-medium -mt-1">All-in-One Local Services</div>
              </div>
            </Link>

            {/* DESKTOP NAV */}
            <div className="hidden lg:flex items-center space-x-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-medium 
                       ${isActive ? "text-indigo-600 bg-indigo-50" : "text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"}`
                    }
                  >
                    <Icon className="w-5 h-5" />
                    {link.name}
                  </NavLink>
                );
              })}

              {/* SERVICES DROPDOWN */}
              <div
                className="relative"
                onMouseEnter={() => setServicesDropdownOpen(true)}
                onMouseLeave={() => setServicesDropdownOpen(false)}
              >
                <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-indigo-600 font-medium rounded-xl hover:bg-indigo-50 transition-all">
                  Services
                  <ChevronDown className={`w-4 h-4 transition-transform ${servicesDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {servicesDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 p-3 animate-in fade-in slide-in-from-top duration-200">
                    <div className="flex items-center gap-2 px-3 py-2 mb-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span className="text-sm font-semibold text-gray-900">Our Services</span>
                    </div>

                    <div className="space-y-1">
                      {serviceLinks.map((service) => {
                        const Icon = service.icon;
                        return (
                          <Link
                            key={service.path}
                            to={service.path}
                            className="group flex items-start gap-3 p-3 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all"
                          >
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${service.gradient} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                              <Icon className="w-5 h-5" />
                            </div>

                            <div>
                              <div className="font-semibold text-gray-900 group-hover:text-indigo-600">
                                {service.name}
                              </div>
                              <div className="text-xs text-gray-500">{service.description}</div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT SIDE (Cleaned) */}
            <div className="hidden lg:flex items-center gap-3">

              {/* SEARCH */}
              {/* <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2.5 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              >
                <Search className="w-5 h-5" />
              </button> */}

              {/* NOTIFICATIONS */}
              {isAuthenticated && (
                <button className="relative p-2.5 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-all">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              )}

              {/* ===================== GUEST ===================== */}
              {!isAuthenticated && (
                <>
                  <Link
                    to="/login"
                    className="px-5 py-2.5 text-indigo-600 font-semibold hover:bg-indigo-50 rounded-xl"
                  >
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                  >
                    Sign Up
                  </Link>
                </>
              )}

              {/* ===================== NORMAL USER ===================== */}
              {isAuthenticated && user?.role === "user" && (
                <div
                  className="relative"
                  onMouseEnter={() => {
                    if (closeTimeoutRef.current) {
                      clearTimeout(closeTimeoutRef.current);
                    }
                    setProfileDropdownOpen(true)
                  }}
                  onMouseLeave={() => {
                    closeTimeoutRef.current = setTimeout(() => {
                      setProfileDropdownOpen(false)
                    }, 200)
                  }}
                >
                  <button className="flex items-center gap-3 px-3 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      {user?.fullName?.charAt(0)}
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${profileDropdownOpen ? "rotate-180" : ""}`} />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2">

                      <div className="px-3 py-3 border-b border-gray-100">
                        <div className="font-semibold text-gray-900">{user?.fullName}</div>
                        <div className="text-sm text-gray-500">{user?.email}</div>
                      </div>

                      <div className="py-2 space-y-1">
                        <Link to="/profile" className="flex items-center gap-3 px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl">
                          <User className="w-4 h-4" />
                          My Profile
                        </Link>

                        <Link to="/bookings" className="flex items-center gap-3 px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl">
                          <Clock className="w-4 h-4" />
                          My Bookings
                        </Link>

                        <Link to="/settings" className="flex items-center gap-3 px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl">
                          <Settings className="w-4 h-4" />
                          Settings
                        </Link>
                      </div>

                      <div className="pt-2 border-t border-gray-100">
                        <button
                          onClick={handleLogOut}
                          className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl font-medium"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ===================== HOTEL OWNER ===================== */}
              {isAuthenticated && user?.role === "hotel_owner" && (
                <Link
                  to="/hotel/dashboard"
                  className="px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:scale-105 transition-all"
                >
                  Go to Hotel Dashboard
                </Link>
              )}

              {/* ===================== VEHICLE OWNER ===================== */}
              {isAuthenticated && user?.role === "vehicle_owner" && (
                <Link
                  to="/vehicle/dashboard"
                  className="px-5 py-2.5 bg-green-600 text-white font-semibold rounded-xl shadow-lg hover:scale-105 transition-all"
                >
                  Go to Ride Dashboard
                </Link>
              )}

              {/* ===================== Restaurant Owner ===================== */}
              {isAuthenticated && user?.role === "restaurant_owner" && (
                <Link
                  to="/restaurant/dashboard"
                  className="px-5 py-2.5 bg-linear-to-r from-orange-600 via-amber-500 to-yellow-500 text-white font-semibold rounded-xl shadow-lg hover:scale-105 transition-all"
                >
                  Go to Restaurant Dashboard
                </Link>
              )}

              {/* ===================== TIFFIN PROVIDER ===================== */}
              {isAuthenticated && user?.role === "tiffin_provider" && (
                <Link
                  to="/tiffin/dashboard"
                  className="px-5 py-2.5 bg-purple-600 text-white font-semibold rounded-xl shadow-lg hover:scale-105 transition-all"
                >
                  Go to Tiffin Dashboard
                </Link>
              )}

              {/* ===================== ADMIN ===================== */}
              {isAuthenticated && user?.role === "admin" && (
                <Link
                  to="/admin/dashboard"
                  className="px-5 py-2.5 bg-purple-600 text-white font-semibold rounded-xl shadow-lg hover:scale-105 transition-all"
                >
                  Go to Admin Dashboard
                </Link>
              )}



            </div>

            {/* MOBILE MENU BUTTON */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 hover:bg-gray-100 rounded-xl transition-all"
            >
              <Menu className="w-6 h-6 text-gray-700" />
            </button>

          </div>

          {/* SEARCH BAR */}
          {/* {searchOpen && (
            <div className="hidden lg:block pb-4">
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search hotels, restaurants, transport..."
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500"
                  autoFocus
                />
              </div>
            </div>
          )} */}
        </nav>
      </header>

      {/* MOBILE BACKDROP */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] lg:hidden"
        />
      )}

      {/* MOBILE SIDEBAR */}
      <div
        className={`fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-white z-[70] transform transition-transform duration-300 ${mobileMenuOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex flex-col h-full">

          {/* MOBILE HEADER (FIXED LOGO + TEXT) */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">

              <div className="w-14 h-14 flex items-center justify-center">
                <img
                  src="/mayyourjourneyLogo.png"
                  alt="May Your Journey"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col">
                <span className="font-bold text-gray-900 text-lg leading-tight">
                  May Your Journey
                </span>
                <span className="text-xs text-gray-500 leading-none">
                  All-in-One Local Services
                </span>
              </div>

            </div>

            <button onClick={() => setMobileMenuOpen(false)}>
              <X className="w-6 h-6 text-gray-700" />
            </button>
          </div>

          {/* MOBILE CONTENT */}
          <div className="flex-1 overflow-y-auto p-6">

            {/* SEARCH */}
            {/* <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div> */}

            {/* PAGE LINKS */}
            <div className="space-y-2 mb-6">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-indigo-50 rounded-xl"
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{link.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* SERVICES */}
            <div className="mb-6">
              <div className="flex items-center gap-2 px-4 py-2 mb-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-semibold text-gray-900">Services</span>
              </div>

              <div className="space-y-2">
                {serviceLinks.map((service) => {
                  const Icon = service.icon;
                  return (
                    <Link
                      key={service.path}
                      to={service.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 rounded-xl"
                    >
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${service.gradient} flex items-center justify-center text-white shadow-md`}>
                        <Icon className="w-5 h-5" />
                      </div>

                      <div>
                        <div className="font-semibold text-gray-900">{service.name}</div>
                        <div className="text-xs text-gray-500">{service.description}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* AUTH — MOBILE */}
            {isAuthenticated ? (
              <div className="space-y-2 pt-6 border-t border-gray-100">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-indigo-50 rounded-xl"
                >
                  <User className="w-5 h-5" />
                  <span>My Profile</span>
                </Link>

                <Link
                  to="/bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-indigo-50 rounded-xl"
                >
                  <Clock className="w-5 h-5" />
                  <span>My Bookings</span>
                </Link>



                <button
                  onClick={() => {
                    handleLogOut();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-6 border-t border-gray-100">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full px-4 py-3 text-center text-indigo-600 font-semibold hover:bg-indigo-50 rounded-xl"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full px-4 py-3 text-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-md"
                >
                  Sign Up
                </Link>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
