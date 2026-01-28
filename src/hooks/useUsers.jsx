import { useEffect, useState } from "react"
import { AxiosInstance } from "../utils/api"

export default function useUsers() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)
    const fetchUsers = async () => {
        try {
            setLoading(true)
            const res = await AxiosInstance.get("/users")
            setUsers(res.users)
        } catch (error) {
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchUsers()
    }, [])

    return { users, refetchUsers: fetchUsers, loading }
}
