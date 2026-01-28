// src/ProtectedRoutes/ProtectedRoute.jsx
import { Navigate } from "react-router-dom"
import { useAuth } from "../context/authContext"

export default function AdminRoutes({ children }) {
    const { user, loading } = useAuth()

    if (loading) return <div>Loading...</div>
    if (!user) return <Navigate to="/login" replace />
    if (user.role !== "super-admin") return <Navigate to="/" replace />

    return children
}
