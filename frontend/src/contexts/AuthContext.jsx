import { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const saveAuthData = (user, token) => {
        localStorage.setItem("accessToken", token);
        localStorage.setItem("user", JSON.stringify(user));
        setUser(user);
    };

    const logout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        setUser(null);
    };

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem("accessToken");
            if (token) {
                try {
                    const res = await api.get("/auth/profile", {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                    setUser(res.data.user);
                } catch {
                    logout();
                }
            }
            setLoading(false);
        }
        fetchUser();
    }, []);


    const isAuthenticated = !!user;

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            loading,
            isAuthenticated,
            saveAuthData,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth =()=> useContext(AuthContext)