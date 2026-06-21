import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({children, requireAdmin = false}) =>{
    const {user, loading, isAdmin} = useAuth();

    if(loading){
        return(
            <div className="flex h-screem items-center justify-center bg-gray-950">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            </div>
        )
    }
    if(!user){
        return <Navigate to="/login" replace />
    }
    if (requireAdmin && !isAdmin){
        return <Navigate to="/" replace />
    }
    return children;
}

export default ProtectedRoute;