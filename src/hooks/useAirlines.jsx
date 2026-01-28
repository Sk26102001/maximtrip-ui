import { useEffect, useState } from "react"
import { AxiosInstance } from "../utils/api"

export default function useAirlines() {
    const [airlines, setAirlines] = useState([])
    const [loading, setLoading] = useState(false)
    const fetchAirlines = async () => {
        try {
            setLoading(true)
            const res = await AxiosInstance.get("/airlines")
            setAirlines(res)
        } catch (error) {
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchAirlines()
    }, [])

    return { airlines, refetchAirlines: fetchAirlines, loading }
}
