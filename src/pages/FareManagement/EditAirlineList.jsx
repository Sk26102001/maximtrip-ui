import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function EditAirline() {
    const navigate = useNavigate()
    const { id } = useParams()

    const baseURL = import.meta.env.VITE_BASE_URL
    console.log(baseURL)

    const [loading, setLoading] = useState(false)
    const [airline, setAirline] = useState({
        name: '',
        code: '',
        logo: '',
    })

    /* ==============================
       FETCH AIRLINE DETAILS
    ============================== */
    useEffect(() => {
        const fetchAirline = async () => {
            try {
                const token = localStorage.getItem('maximtrip_token') || sessionStorage.getItem('maximtrip_token')

                if (!token) {
                    toast.error('Authentication required')
                    navigate('/login')
                    return
                }

                const { data } = await axios.get(`${baseURL}/api/airlines/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                setAirline({
                    name: data.name,
                    code: data.code,
                    logo: data.logo,
                })
            } catch (error) {
                toast.error(error?.response?.data?.message || 'Failed to load airline data')
                navigate('/airline-list')
            }
        }

        fetchAirline()
    }, [id, navigate])

    /* ==============================
       UPDATE AIRLINE (AXIOS)
    ============================== */
    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        const token = localStorage.getItem('maximtrip_token') || sessionStorage.getItem('maximtrip_token')

        if (!token) {
            toast.error('Authentication required')
            setLoading(false)
            navigate('/login')
            return
        }

        const formData = new FormData(e.target)

        try {
            await axios.put(`${baseURL}/api/airlines/${id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                },
            })

            toast.success('Airline updated successfully')
            navigate('/airline-list')
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Update failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-8">
            <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
                <h1 className="text-2xl font-bold">Edit Airline</h1>

                <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            name="name"
                            value={airline.name}
                            onChange={(e) =>
                                setAirline({
                                    ...airline,
                                    name: e.target.value,
                                })
                            }
                            placeholder="Name"
                            required
                        />

                        <Input
                            name="code"
                            value={airline.code}
                            onChange={(e) =>
                                setAirline({
                                    ...airline,
                                    code: e.target.value,
                                })
                            }
                            placeholder="Code"
                            required
                        />
                    </div>

                    {/* CURRENT LOGO */}
                    {airline.logo && <img src={`${baseURL}/${airline.logo}`} alt="Airline Logo" className="h-10 w-24 rounded border bg-white object-contain p-1" />}

                    {/* UPDATE LOGO */}
                    <Input name="logo" type="file" accept="image/*" />

                    <Button disabled={loading}>{loading ? 'Updating...' : 'Update Airline'}</Button>
                </form>
            </div>
        </div>
    )
}
