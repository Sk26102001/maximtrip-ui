import { createContext, useContext, useEffect, useState } from "react"
import { AxiosInstance } from "../utils/api"

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchUser = async () => {
        try {
            setLoading(true)
            const res = await AxiosInstance.post("/users/current-user")
            setUser(res.user || null)
            if (!res.user) {
                localStorage.removeItem("maximtrip_token")
                sessionStorage.removeItem("maximtrip_token")
            }
        } catch (error) {
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUser()
    }, [])

    return (
        <AuthContext.Provider value={{ user, setUser, loading, refetchUser: fetchUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
