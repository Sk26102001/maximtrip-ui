import { useEffect, useState } from "react"
import { AxiosInstance } from "../utils/api"

export default function useSegments() {
    const [segments, setSegments] = useState([])
    const [loading, setLoading] = useState(false)
    const [page, setPage] = useState(1)

    const [totalPage, setTotalPage] = useState(1)
    const fetchSegments = async () => {
        try {
            setLoading(true)
            const res = await AxiosInstance.get(`/segments?page=${page}&limit=50`)
            setSegments(res.segments)
            setTotalPage(res.totalPage)
        } catch (error) {
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchSegments()
        }, 500)
        return () => clearTimeout(timeout)
    }, [page])

    return { segments, refetchSegments: fetchSegments, loading, page, setPage, totalPage }
}
