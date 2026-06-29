import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from '../Pages/Login'
import SignUp from '../Pages/SignUp'
import Home from '../Pages/Home'
import About from '../Pages/About'
import Contact from '../Pages/Contact'

import HotelLayout from '../components/Hotel/Layout'
import HotelDashboard from '../Pages/Hotel/Dashboard'
import ProtectedRoute from './ProtectedRoute'
import GuestRoute from './GuestRoute'
import PublicLayout from '../components/PublicLayout'

import RideLayout from '../components/Ride/Layout'
import RideDashboard from '../Pages/Ride/Dashboard'

import Hotel from '../Pages/Hotel'
import HotelDetail from '../Pages/HotelDetail'
import RoomDetail from '../Pages/RoomDetail'

import Ride from '../Pages/Ride'

import Hotels from '../Pages/Hotel/Hotels'
import Rooms from '../Pages/Hotel/Rooms'
import NotFound from '../Pages/NotFound'
import HotelDetails from '../Pages/Hotel/HotelDetails'
import BookingSuccess from '../Pages/BookingSuccess'
import Bookings from '../Pages/Hotel/Bookings'

import Vehicles from '../Pages/Ride/Vehicles'
import HotelKYC from '../Pages/Hotel/HotelKyc'

import AdminLayout from '../components/Admin/Layout'
import AdminDashboard from '../Pages/Admin/Dashboard'

import RestaurantLayout from '../components/Restaurant/Layout'
import RestaurantDashboard from '../Pages/Restaurant/Dashboard'
import Restaurants from '../Pages/Restaurant/Restaurants'
import Menu from '../Pages/Restaurant/Menu'
import Restaurant from '../Pages/restaurant'
import RestaurantDetail from '../Pages/RestaurantDetail'
import Orders from '../Pages/Restaurant/Orders'
import ScrollToTop from '../components/Shared/ScrollToTop'
import ForgotPassword from '../Pages/ForgotPassword'
import ResetPassword from '../Pages/ResetPassword'



const AppRoutes = () => {
  return (
    <BrowserRouter>

      <ScrollToTop />

      <Routes>

        {/* PUBLIC LAYOUT */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/hotels" element={<Hotel />} />
          <Route path="/hotels/:id" element={<HotelDetail />} />
          <Route path="/hotels/:hotelId/rooms/:roomId" element={<RoomDetail />} />
          <Route path="/booking-success/:id" element={<BookingSuccess />} />

          <Route path="/ride" element={<Ride />} />

          <Route path='/restaurants' element={<Restaurant />} />
          <Route path="/restaurant/:restaurantId" element={<RestaurantDetail />}
          />


        </Route>



        {/* GUEST ROUTES (not logged in) */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* FORGOT PASSWORD FLOW */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Route>


        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path='/admin' element={<AdminLayout />}>
            <Route path='dashboard' index element={<AdminDashboard />} />
          </Route>


        </Route>


        {/* HOTEL OWNER PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["hotel_owner"]} />}>
          <Route path="/hotel" element={<HotelLayout />}>
            <Route path="dashboard" element={<HotelDashboard />} />
            <Route path="kyc" element={<HotelKYC />} />
            <Route path="hotels" element={<Hotels />} />
            <Route path="hotel/:id" element={<HotelDetails />} />
            <Route path="rooms" element={<Rooms />} />
            <Route path="bookings" element={<Bookings />} />
          </Route>
        </Route>


        {/* VEHICLE OWNER PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRoles={["vehicle_owner"]} />}>
          <Route path="/vehicle" element={<RideLayout />}>
            <Route path="dashboard" element={<RideDashboard />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="bookings" element={<h1>Ride Bookings</h1>} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["restaurant_owner"]} />}>
          <Route path="/restaurant" element={<RestaurantLayout />} >
            <Route path="dashboard" element={<RestaurantDashboard />} />
            <Route path="restaurants" element={<Restaurants />} />
            <Route path="menu" element={<Menu />} />
            <Route path="orders" element={<Orders />} />
            <Route path="customers" element={<h1>Restaurant Customers</h1>} />
            <Route path="qrcodes" element={<h1>Restaurant QR Codes</h1>} />
            <Route path="settings" element={<h1>Restaurant Settings</h1>} />
          </Route>
        </Route>

        {/* SYSTEM */}
        <Route path="/not-authorized" element={<h1>Access Denied</h1>} />
        <Route path="*" element={<NotFound />} />


      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
