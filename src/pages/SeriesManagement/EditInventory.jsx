import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import useAirlines from '@/hooks/useAirlines'
import { AxiosInstance } from '@/utils/api'

// ------------------- useAirports Hook -------------------
function useAirports() {
    const [airports, setAirports] = useState([])
    const [loading, setLoading] = useState(false)

    const searchAirports = async (query) => {
        if (!query) return setAirports([])
        try {
            setLoading(true)
            const res = await AxiosInstance.get(`/airports?q=${query}`)
            setAirports(res?.airports || [])
        } catch (err) {
            console.error('Error fetching airports', err?.message || err)
        } finally {
            setLoading(false)
        }
    }

    return { airports, searchAirports, loading }
}

function AirportInput({ label, value, onChange, placeholder = 'Type airport name or city' }) {
    const [query, setQuery] = useState(value || '')
    const { airports, searchAirports } = useAirports()

    useEffect(() => {
        setQuery(value || '')
    }, [value])

    const handleChange = (e) => {
        const v = e.target.value
        setQuery(v)
        searchAirports(v)

        const match = airports.find((a) => a.airportCity.toLowerCase() === v.toLowerCase() || a.airportName.toLowerCase() === v.toLowerCase())

        onChange?.({
            city: v,
            code: match ? match.airportCode.toUpperCase() : '',
        })
    }

    return (
        <div className="w-full">
            <Input value={query} onChange={handleChange} placeholder={placeholder} list={`${label}-options`} />

            <datalist id={`${label}-options`}>
                {airports.map((a) => (
                    <option key={a._id} value={a.airportCity}>
                        {a.airportCode} - {a.airportName}
                    </option>
                ))}
            </datalist>
        </div>
    )
}

// ------------------- Airline Input Component -------------------
function AirlineInput({ airlineName, airlineCode, onAirlineNameChange, onAirlineCodeChange }) {
    const { airlines } = useAirlines()

    // Auto-fill airline code when airline name changes
    useEffect(() => {
        if (!airlineName) {
            onAirlineCodeChange?.('')
            return
        }

        const matched = airlines.find((a) => a.name.toLowerCase() === airlineName.toLowerCase())
        if (matched) {
            onAirlineCodeChange?.(matched.code.toUpperCase())
        }
    }, [airlineName, airlines, onAirlineCodeChange])

    return (
        <div className="space-y-2">
            <div>
                <Input value={airlineName} onChange={(e) => onAirlineNameChange?.(e.target.value)} placeholder="Type airline name" list="airlineList" />
                <datalist id="airlineList">
                    {airlines.map((a) => (
                        <option key={a._id} value={a.name}>
                            {a.code}
                        </option>
                    ))}
                </datalist>
            </div>
            <div>
                <Input value={airlineCode} onChange={(e) => onAirlineCodeChange?.(e.target.value)} placeholder="Auto-filled code" readOnly className="bg-gray-50" />
            </div>
        </div>
    )
}

// ------------------- TimeInput Component -------------------
function TimeInput({ value, onChange, placeholder = 'HH:MM' }) {
    return <Input type="time" value={value || ''} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} className="w-full" />
}

// ------------------- Main Component -------------------
export default function EditInventory() {
    const navigate = useNavigate()
    const { inventoryId } = useParams()
    const { airlines } = useAirlines()

    const [inventory, setInventory] = useState({})
    const [series, setSeries] = useState({})
    const [travelDates, setTravelDates] = useState([])

    const [basePrice, setBasePrice] = useState(0)
    const [tax, setTax] = useState(0)
    const [totalPrice, setTotalPrice] = useState(0)
    const [status, setStatus] = useState('')

    // Airline state for each travel date
    const [airlineNames, setAirlineNames] = useState({})
    const [airlineCodes, setAirlineCodes] = useState({})

    // Airport states for each travel date
    const [fromCities, setFromCities] = useState({})
    const [fromCodes, setFromCodes] = useState({})
    const [toCities, setToCities] = useState({})
    const [toCodes, setToCodes] = useState({})

    /* -------------------- PRICE AUTO CALC -------------------- */
    useEffect(() => {
        setTotalPrice((Number(basePrice) || 0) + (Number(tax) || 0))
    }, [basePrice, tax])

    /* -------------------- FETCH INVENTORY -------------------- */
    useEffect(() => {
        const fetchInventory = async () => {
            try {
                const res = await AxiosInstance.get(`/series/inventory-by-id/${inventoryId}`)
                const inv = res.data

                setInventory(inv)
                setSeries(inv.seriesId || {})
                const dates = inv.inventoryDates || []
                setTravelDates(dates)

                setBasePrice(inv.basePrice || 0)
                setTax(inv.tax || 0)
                setTotalPrice(inv.totalPrice || 0)
                setStatus(inv.status || '')

                // Initialize states from inventory dates
                const initialAirlineNames = {}
                const initialAirlineCodes = {}
                const initialFromCities = {}
                const initialFromCodes = {}
                const initialToCities = {}
                const initialToCodes = {}

                dates.forEach((date, index) => {
                    initialAirlineNames[index] = date.airlineName || ''
                    initialAirlineCodes[index] = date.airlineCode || ''
                    initialFromCities[index] = date.fromCity || ''
                    initialFromCodes[index] = date.fromCode || ''
                    initialToCities[index] = date.toCity || ''
                    initialToCodes[index] = date.toCode || ''
                })

                setAirlineNames(initialAirlineNames)
                setAirlineCodes(initialAirlineCodes)
                setFromCities(initialFromCities)
                setFromCodes(initialFromCodes)
                setToCities(initialToCities)
                setToCodes(initialToCodes)
            } catch (err) {
                toast.error('Failed to fetch inventory')
            }
        }

        if (inventoryId) fetchInventory()
    }, [inventoryId])

    const updateFromAirport = (index, { city, code }) => {
        setFromCities((p) => ({ ...p, [index]: city }))
        setFromCodes((p) => ({ ...p, [index]: code }))

        updateTravelDateField(index, 'fromCity', city)
        updateTravelDateField(index, 'fromCode', code)
    }

    const updateToAirport = (index, { city, code }) => {
        setToCities((p) => ({ ...p, [index]: city }))
        setToCodes((p) => ({ ...p, [index]: code }))

        updateTravelDateField(index, 'toCity', city)
        updateTravelDateField(index, 'toCode', code)
    }

    /* -------------------- HELPERS -------------------- */
    const updateTravelDateField = (index, field, value) => {
        setTravelDates((prev) => {
            const updated = [...prev]
            updated[index] = { ...updated[index], [field]: value }
            return updated
        })
    }

    const updateAirlineName = (index, value) => {
        setAirlineNames((prev) => ({ ...prev, [index]: value }))

        // Auto-fill airline code
        const matched = airlines.find((a) => a.name.toLowerCase() === value.toLowerCase())
        if (matched) {
            setAirlineCodes((prev) => ({ ...prev, [index]: matched.code.toUpperCase() }))
            updateTravelDateField(index, 'airlineCode', matched.code.toUpperCase())
        }

        updateTravelDateField(index, 'airlineName', value)
    }

    const updateAirlineCode = (index, value) => {
        setAirlineCodes((prev) => ({ ...prev, [index]: value }))
        updateTravelDateField(index, 'airlineCode', value)
    }

    const removeTravelDate = (index) => {
        setTravelDates((prev) => prev.filter((_, i) => i !== index))

        // Clean up all states
        const statesToClean = [setAirlineNames, setAirlineCodes, setFromCities, setFromCodes, setToCities, setToCodes]

        statesToClean.forEach((setState) => {
            setState((prev) => {
                const newState = { ...prev }
                delete newState[index]

                // Re-index remaining entries
                const reindexed = {}
                Object.entries(newState).forEach(([oldIdx, value], newIdx) => {
                    reindexed[newIdx] = value
                })
                return reindexed
            })
        })
    }

    /* -------------------- SUBMIT -------------------- */
    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!status) {
            toast.error('Please select inventory status')
            return
        }

        // Ensure all data is included in payload
        const updatedTravelDates = travelDates.map((date, index) => ({
            ...date,
            airlineName: airlineNames[index] || '',
            airlineCode: airlineCodes[index] || '',
            fromCity: fromCities[index] || '',
            fromCode: fromCodes[index] || '',
            toCity: toCities[index] || '',
            toCode: toCodes[index] || '',
        }))

        const payload = {
            agencyId: inventory.agencyId,
            basePrice,
            tax,
            totalPrice,
            status,
            inventoryDates: updatedTravelDates,
        }

        try {
            await AxiosInstance.put(`/series/edit-inventory/${inventoryId}`, payload)
            toast.success('Inventory updated successfully')

            setTimeout(() => {
                navigate(`/series-segment-list/inventory-list/${series._id}`)
            }, 500)
        } catch (err) {
            toast.error('Failed to update inventory')
        }
    }

    /* ========================================================= */

    return (
        <div className="p-8">
            <div className="space-y-6 rounded bg-white px-8 py-6 shadow-xl">
                <h1 className="text-2xl font-bold">Edit Inventory</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* ================= INVENTORY DATES ================= */}
                    <div className="overflow-x-auto border bg-white shadow-md">
                        <Table>
                            <TableHeader>
                                <TableRow className="pointer-events-none border-t border-b border-gray-300 bg-gray-200">
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Group Code</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Travel Date</TableHead>
                                    <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">PNR</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Seats</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Airline Name</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Airline Code</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Airline No</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Depart Time</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Arrive Time</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">From City</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">From Code</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">To City</TableHead>
                                    <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">To Code</TableHead>
                                    <TableHead className="border-gray-300 px-2 py-3 text-base font-bold">Action</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {travelDates.map((row, index) => (
                                    <TableRow key={row._id || index}>
                                        {/* Group Code */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Input
                                                value={row.groupCode || ''}
                                                onChange={(e) => updateTravelDateField(index, 'groupCode', e.target.value)}
                                                placeholder="Group Code"
                                            />
                                        </TableCell>

                                        {/* Travel Date */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <span className="font-medium">
                                                {new Date(row.travelDate).toLocaleDateString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </span>
                                        </TableCell>

                                        {/* PNR */}
                                        <TableCell className="border-r border-gray-300 px-4 py-3 text-center">
                                            <Input value={row.pnr || ''} onChange={(e) => updateTravelDateField(index, 'pnr', e.target.value)} placeholder="PNR" />
                                        </TableCell>

                                        {/* Seats */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Input
                                                type="number"
                                                value={row.seats || 0}
                                                onChange={(e) => updateTravelDateField(index, 'seats', Number(e.target.value) || 0)}
                                                placeholder="Seats"
                                                min="0"
                                            />
                                        </TableCell>

                                        {/* Airline Name with autocomplete */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Input
                                                value={airlineNames[index] || ''}
                                                onChange={(e) => updateAirlineName(index, e.target.value)}
                                                placeholder="Type airline name"
                                                list={`airline-options-${index}`}
                                            />
                                            <datalist id={`airline-options-${index}`}>
                                                {airlines.map((a) => (
                                                    <option key={a._id} value={a.name}>
                                                        {a.code}
                                                    </option>
                                                ))}
                                            </datalist>
                                        </TableCell>

                                        {/* Airline Code (auto-filled) */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Input
                                                value={airlineCodes[index] || ''}
                                                onChange={(e) => updateAirlineCode(index, e.target.value)}
                                                placeholder="Code"
                                                className="bg-gray-50"
                                            />
                                        </TableCell>

                                        {/* Airline Number */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Input
                                                value={row.airlineNumber || ''}
                                                onChange={(e) => updateTravelDateField(index, 'airlineNumber', e.target.value)}
                                                placeholder="Flight No."
                                            />
                                        </TableCell>

                                        {/* Depart Time with time picker */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <TimeInput value={row.departTime || ''} onChange={(value) => updateTravelDateField(index, 'departTime', value)} />
                                        </TableCell>

                                        {/* Arrive Time with time picker */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <TimeInput value={row.arriveTime || ''} onChange={(value) => updateTravelDateField(index, 'arriveTime', value)} />
                                        </TableCell>

                                        {/* From City with airport autocomplete */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <AirportInput
                                                label={`from-${index}`}
                                                value={fromCities[index] || ''}
                                                onChange={(data) => updateFromAirport(index, data)}
                                                placeholder="From city"
                                            />

                                            {/* <Input value={fromCodes[index] || ''} readOnly className="bg-gray-50" /> */}
                                        </TableCell>

                                        {/* From Code (auto-filled) */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Input value={fromCodes[index] || ''} readOnly placeholder="Code" className="bg-gray-50" />
                                        </TableCell>

                                        {/* To City with airport autocomplete */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <AirportInput
                                                label={`to-${index}`}
                                                value={toCities[index] || ''}
                                                onChange={(data) => updateToAirport(index, data)}
                                                placeholder="To city"
                                            />

                                            {/* <Input value={toCodes[index] || ''} readOnly className="bg-gray-50" /> */}
                                        </TableCell>

                                        {/* To Code (auto-filled) */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Input value={toCodes[index] || ''} readOnly placeholder="Code" className="bg-gray-50" />
                                        </TableCell>

                                        {/* Action */}
                                        <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => removeTravelDate(index)}
                                                title="Remove this date"
                                                className="text-2xl"
                                            >
                                                🗑
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => navigate(`/series-segment-list/inventory-list/${series._id}`)}>
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                            Update Inventory
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
