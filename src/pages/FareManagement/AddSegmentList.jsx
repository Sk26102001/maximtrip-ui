import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import useAirlines from '@/hooks/useAirlines'
import { AxiosInstance } from '@/utils/api'

function useAirports() {
    const [airports, setAirports] = useState([])
    const [loading, setLoading] = useState(false)

    const searchAirports = async (query) => {
        if (!query) return setAirports([])
        try {
            setLoading(true)
            const res = await AxiosInstance.get(`/airports?q=${query}`)
            setAirports(res.airports || [])
        } catch (err) {
            console.error('Error fetching airports', err?.message || err)
        } finally {
            setLoading(false)
        }
    }

    return { airports, searchAirports }
}

function AirportInput({ label, name }) {
    const [query, setQuery] = useState('')
    const { airports, searchAirports } = useAirports()

    const handleChange = (e) => {
        const value = e.target.value
        setQuery(value)
        searchAirports(value)
    }

    return (
        <div>
            <label htmlFor={name} className="mb-1 block text-sm font-medium">
                {label}
            </label>
            <Input id={name} name={name} value={query} onChange={handleChange} placeholder="Type airport code, city or name" list={`${name}-options`} required />

            <datalist id={`${name}-options`}>
                {airports?.map((a) => (
                    <option key={a._id} value={a.airportCode}>
                        {a.airportCode} - {a.airportCity} ({a.airportName}, {a.countryName})
                    </option>
                ))}
            </datalist>
        </div>
    )
}

export default function AddSegment() {
    const { airlines } = useAirlines()
    const navigate = useNavigate()

    const [selectedAirlines, setSelectedAirlines] = useState([])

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

    const handleSegmentForm = async (e) => {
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
            const res = await AxiosInstance.post('/segments', {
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

            toast.success('Segment added successfully')
            navigate('/fare-alert-list')
        } catch (error) {
            toast.error(error?.message || err)
        }
    }

    return (
        <div className="p-8">
            <div className="w-full rounded bg-white px-8 shadow-xl">
                <div className="w-full">
                    <div className="card-body space-y-6">
                        <h1 className="text-main text-3xl font-bold">Add Fare Alert</h1>
                        <form className="space-y-6" onSubmit={handleSegmentForm}>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {/* Dates */}
                                <div>
                                    <label htmlFor="from-depart-date" className="mb-1 block text-sm font-medium">
                                        From Depart Date
                                    </label>
                                    <Input name="departFromDate" id="from-depart-date" type="date" required />
                                </div>
                                <div>
                                    <label htmlFor="to-depart-date" className="mb-1 block text-sm font-medium">
                                        To Depart Date
                                    </label>
                                    <Input id="to-depart-date" type="date" required name="departToDate" />
                                </div>
                                {/* Airport Inputs with autocomplete */}
                                <AirportInput label="From Airport" name="fromAirport" />
                                <AirportInput label="To Airport" name="toAirport" />
                                {/* Pax Info */}
                                <div>
                                    <label htmlFor="adult" className="mb-1 block text-sm font-medium">
                                        Adult
                                    </label>
                                    <Input id="adult" type="number" name="adult" required defaultValue={1} placeholder="Number of Adult" />
                                </div>
                                <div>
                                    <label htmlFor="children" className="mb-1 block text-sm font-medium">
                                        Children
                                    </label>
                                    <Input id="children" type="number" required name="children" defaultValue={0} placeholder="Number of Children" />
                                </div>
                                <div>
                                    <label htmlFor="infant" className="mb-1 block text-sm font-medium">
                                        Infant
                                    </label>
                                    <Input id="infant" type="number" required name="infant" defaultValue={0} placeholder="Number of Infant" />
                                </div>
                                {/* Price */}
                                <div>
                                    <label htmlFor="price" className="mb-1 block text-sm font-medium">
                                        Price
                                    </label>
                                    <Input id="price" type="number" required name="alertPrice" placeholder="Enter Alert Price" />
                                </div>
                                {/* Status */}
                                <div>
                                    <label htmlFor="status" className="mb-1 block text-sm font-medium">
                                        Status
                                    </label>

                                    <Select id="status" className="select select-bordered w-full focus:outline-none" required name="status">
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
                                {/* Airlines */}
                                <div>
                                    <label htmlFor="airline" className="mb-1 block text-sm font-medium">
                                        Airline
                                    </label>
                                    <div className="border-base-300 flex flex-wrap gap-2 rounded-lg border p-2">
                                        {selectedAirlines.map((id) => {
                                            const airline = airlines.find((a) => a._id === id)
                                            return (
                                                <span key={id} className="bg-main flex items-center gap-1 rounded-full px-4 py-1 text-sm text-white">
                                                    {airline?.name}
                                                    <Button type="button" className="ml-1 text-white hover:text-gray-200" onClick={() => removeAirline(id)}>
                                                        ✕
                                                    </Button>
                                                </span>
                                            )
                                        })}

                                        <select
                                            id="airline"
                                            name="airline"
                                            onChange={handleSelect}
                                            defaultValue=""
                                            className="select select-bordered w-auto min-w-[150px] focus:outline-none"
                                            required={!selectedAirlines.length}
                                        >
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
                            <div className="flex gap-2 pt-4">
                                <Button type="submit"> Add Fare Alert</Button>
                                <Button type="reset" className="bg-green-500 text-lg text-white shadow-md transition-all duration-300 hover:bg-green-500/90 hover:shadow-lg">
                                    Reset
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
