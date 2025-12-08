import {Navigate} from "react-router-dom";
import {jwtDecode} from "jwt-decode";
import apiClient from "../api";
import {REFRESH_TOKEN, ACCESS_TOKEN} from "../constants";
import {useState, useEffect} from "react";

function ProtectedRoute({children}) {
    const [isAuthenticated, setIsAuthenticated] = useState(null);

    useEffect(() => {
        checkAuth().catch((error) => {
            console.error("Authentication check failed:", error);
            setIsAuthenticated(false);
        });
    }, []);

    const refreshToken = async () => {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN);
        try {
            const response = await apiClient.post("api/token/refresh/", {refresh: refreshToken});
            if (response.status === 200) {
                localStorage.setItem(ACCESS_TOKEN, response.data.access)
                setIsAuthenticated(true)
            } else {
                setIsAuthenticated(false)
            }
        } catch (error) {
            console.error("Token refresh failed:", error);
            setIsAuthenticated(false)
        }
    }

    const checkAuth = async () => {
        const token = localStorage.getItem(ACCESS_TOKEN)
        if (!token) {
            setIsAuthenticated(false)
            return
        }
        const decoded = jwtDecode(token)
        const tokenExpiry = decoded.exp
        const currentTime = Math.floor(Date.now() / 1000)

        if (tokenExpiry < currentTime) {
            const success = await refreshToken()
            setIsAuthenticated(success)
        } else {
            setIsAuthenticated(true)
        }
    }

    if (isAuthenticated === null) {
        return <div>Loading...</div>
    }

    return isAuthenticated ? children : <Navigate to="/login" />
}

export default ProtectedRoute
