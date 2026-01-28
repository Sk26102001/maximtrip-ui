import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { AxiosInstance } from '@/utils/api'

export default function EditAirport() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        airportCode: '',
        airportName: '',
        airportCity: '',
        noOfAirports: '',
        isAirportCity: '',
        countryName: '',
        countryCode: '',
    })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    // 🔹 Fetch airport by ID
    useEffect(() => {
        const fetchAirport = async () => {
            try {
                const res = await AxiosInstance.get(`/airports/${id}`)

                // ✅ res IS already the airport object
                setFormData({
                    airportCode: res.airportCode || '',
                    airportName: res.airportName || '',
                    airportCity: res.airportCity || '',
                    noOfAirports: res.noOfAirports || '',
                    isAirportCity: res.isAirportCity ? 'true' : 'false',
                    countryName: res.countryName || '',
                    countryCode: res.countryCode || '',
                })
            } catch (err) {
                toast.error('Failed to load airport details')
            } finally {
                setLoading(false)
            }
        }

        fetchAirport()
    }, [id])

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await AxiosInstance.put(`/airports/${id}`, {
                ...formData,
                isAirportCity: formData.isAirportCity === 'true',
                noOfAirports: Number(formData.noOfAirports),
            })
            toast.success('Airport updated successfully')
            navigate('/airports')
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to update airport')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return <div className="p-8 text-center text-lg">Loading airport details...</div>
    }

    return (
        <div className="p-8">
            <div className="mx-auto rounded bg-white p-8 shadow-xl">
                <h1 className="text-main mb-6 text-3xl font-bold">Edit Airport</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium">Airport Code</label>
                            <input type="text" name="airportCode" value={formData.airportCode} onChange={handleChange} className="input input-bordered w-full uppercase border-gray-300 border shadow-md" required />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium">Airport Name</label>
                            <input type="text" name="airportName" value={formData.airportName} onChange={handleChange} className="input input-bordered w-full border-gray-300 border shadow-md" required />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium ">City</label>
                            <input
                                type="text"
                                name="airportCity"
                                value={formData.airportCity}
                                onChange={handleChange}
                                className="input input-bordered w-full capitalize border-gray-300 border shadow-md"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium">Number of Airports</label>
                            <input type="number" name="noOfAirports" value={formData.noOfAirports} onChange={handleChange} className="input input-bordered w-full border-gray-300 border shadow-md" required />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium">Is Airport City?</label>
                            <select name="isAirportCity" value={formData.isAirportCity} onChange={handleChange} className="input input-bordered w-full border-gray-300 border shadow-md" required>
                                <option value="" disabled>
                                    Select if this is an airport city
                                </option>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium">Country</label>
                            <input
                                type="text"
                                name="countryName"
                                value={formData.countryName}
                                onChange={handleChange}
                                className="input input-bordered w-full capitalize border-gray-300 border shadow-md"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium">Country Code</label>
                            <input type="text" name="countryCode" value={formData.countryCode} onChange={handleChange} className="input input-bordered w-full uppercase border-gray-300 border shadow-md" required />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" className="rounded bg-gray-200 px-6 py-2 hover:bg-gray-300" onClick={() => navigate('/airports')} disabled={saving}>
                            Cancel
                        </button>
                        <button type="submit" className="bg-main hover:bg-main/90 rounded px-6 py-2 text-white" disabled={saving}>
                            {saving ? 'Saving...' : 'Update Airport'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
