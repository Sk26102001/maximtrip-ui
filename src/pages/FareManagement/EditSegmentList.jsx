import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { AxiosInstance } from '@/utils/api'
import useAirlines from '@/hooks/useAirlines'

export default function EditSegment() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { airlines } = useAirlines()

    const [segment, setSegment] = useState(null)
    const [selectedAirlines, setSelectedAirlines] = useState([])

    // 🔹 Fetch segment details
    useEffect(() => {
        const fetchSegment = async () => {
            try {
                const res = await AxiosInstance.get(`/segments/${id}`)
                setSegment(res)
                setSelectedAirlines(res.airline.map((a) => a._id || a))
            } catch (err) {
                toast.error('Failed to load segment')
            }
        }
        fetchSegment()
    }, [id])

    const handleSelect = (e) => {
        const value = e.target.value
        if (value && !selectedAirlines.includes(value)) {
            setSelectedAirlines([...selectedAirlines, value])
        }
        e.target.value = ''
    }

    const removeAirline = (value) => {
        setSelectedAirlines(selectedAirlines.filter((a) => a !== value))
    }

    const handleUpdate = async (e) => {
        e.preventDefault()
        const data = new FormData(e.target)
        const departFromDate = data.get('departFromDate')
        const departToDate = data.get('departToDate')
        const fromAirport = data.get('fromAirport')
        const toAirport = data.get('toAirport')
        const adult = data.get('adult')
        const child = data.get('children')
        const infant = data.get('infant')
        const alertPrice = data.get('alertPrice')
        const status = data.get('status')

        try {
            await AxiosInstance.put(`/segments/${id}`, {
                departFromDate,
                departToDate,
                fromAirport,
                toAirport,
                airline: selectedAirlines,
                adult,
                child,
                infant,
                alertPrice,
                status,
            })

            toast.success('Segment updated successfully')
            navigate('/segment-list')
        } catch (error) {
            toast.error(error?.message)
        }
    }

    if (!segment) {
        return <div className="p-8 text-center">Loading segment details...</div>
    }

    return (
        <div className="p-8">
            <div className="w-full rounded bg-white px-8 shadow-xl">
                <div className="w-full">
                    <div className="card-body space-y-6">
                        <h1 className="text-main text-3xl font-bold">Edit Segment</h1>
                        <form className="space-y-6" onSubmit={handleUpdate}>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Dapart Date</label>
                                    <Input name="departFromDate" type="date" defaultValue={segment.departFromDate?.slice(0, 10)} className="border-gray-300 shadow-md" />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium">From Airport</label>
                                    <Input name="fromAirport" type="text" defaultValue={segment.fromAirport} className="border-gray-300 shadow-md" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">To Airport</label>
                                    <Input name="toAirport" type="text" defaultValue={segment.toAirport} className="border-gray-300 shadow-md" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Adult</label>
                                    <Input name="adult" type="number" defaultValue={segment.adult} className="border-gray-300 shadow-md" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium ">Children</label>
                                    <Input name="children" type="number" defaultValue={segment.child} className="border-gray-300 shadow-md" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Infant</label>
                                    <Input name="infant" type="number" defaultValue={segment.infant} className="border-gray-300 shadow-md" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Price</label>
                                    <Input name="alertPrice" type="number" defaultValue={segment.alertPrice} className="border-gray-300 shadow-md"/>
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Status</label>
                                    <Select id="status" name="status" defaultValue={segment.status}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="-- Select Status --" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">pending</SelectItem>
                                            <SelectItem value="alert">alert</SelectItem>
                                            <SelectItem value="checked">checked</SelectItem>
                                            <SelectItem value="no-flights">no-flight</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Airline</label>
                                    <div className="border-gray-300 shadow-md flex flex-wrap gap-2 rounded-lg border p-2">
                                        {selectedAirlines.map((id) => {
                                            const airline = airlines.find((a) => a._id === id)
                                            return (
                                                <span key={id} className="bg-green-500 flex items-center rounded-lg gap-1 px-4 py-1 text-sm text-white">
                                                    {airline?.name}
                                                    <Button type="button" className="ml-4 bg-red-700 text-white hover:text-gray-200" onClick={() => removeAirline(id)}>
                                                        ✕ 
                                                    </Button>
                                                </span>
                                            )
                                        })}
                                        <select onChange={handleSelect} defaultValue="" className="select select-bordered w-auto min-w-[150px] focus:outline-none border border-gray-300 shadow-md">
                                            <option value="" disabled>
                                                -- Select Airline --
                                            </option>
                                            {airlines
                                                ?.filter((a) => !selectedAirlines.includes(a._id))
                                                .map((airline) => (
                                                    <option key={airline._id} value={airline._id}>
                                                        {airline.name}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-4">
                                <Button type="submit">Update Segment</Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
