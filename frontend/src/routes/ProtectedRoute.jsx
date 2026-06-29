import { useAuth } from "../contexts/AuthContext";
import { Navigate, Outlet } from "react-router-dom";
import Loader from "../components/Shared/Loader";

const ROLE_ROUTES = {
  hotel_owner: "/hotel/dashboard",
  vehicle_owner: "/vehicle/dashboard",
  admin: "/admin/dashboard",
  restaurant_owner: "/restaurant/dashboard",
  tiffin_provider: "/tiffin/dashboard"

};

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return <Loader />;

  if (!isAuthenticated) {
   
    return (
      <Navigate
        to={`/login`}
        replace
      />
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const redirectPath = ROLE_ROUTES[user?.role] || "/";
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
