import { useAuth } from "../contexts/AuthContext";
import { Navigate ,Outlet } from "react-router-dom";

const GuestRoute = () => {
  const { user, isAuthenticated,loading } = useAuth();
if (loading) return null;
  if (isAuthenticated) {
    // Already logged in → redirect based on role
    if (user?.role === "hotel_owner") return <Navigate to="/hotel/dashboard" replace />;
    if (user?.role === "vehicle_owner") return <Navigate to="/vehicle/dashboard" replace />;
    if (user?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
    if (user?.role === "restaurant_owner") return <Navigate to="/restaurant/dashboard" replace />;
    if (user?.role === "tiffin_provider") return <Navigate to="/tiffin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }
return <Outlet />
 
};

export default GuestRoute;
