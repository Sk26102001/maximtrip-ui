'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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

// ------------------- AirportInput Component -------------------
function AirportInput({ label, name, onCodeSelect, initialValue, initialCode }) {
    const [query, setQuery] = useState('')
    const [code, setCode] = useState('')
    const { airports, searchAirports } = useAirports()

    // Sync state when initialValue arrives from API
    useEffect(() => {
        if (initialValue && query === '') setQuery(initialValue)
        if (initialCode && code === '') {
            setCode(initialCode)
            onCodeSelect?.(initialCode)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialValue, initialCode])

    useEffect(() => {
        if (!query) {
            if (!initialValue) {
                setCode('')
                onCodeSelect?.('')
            }
            return
        }

        const match = airports.find((a) => a.airportCity.toLowerCase() === query.toLowerCase() || a.airportName.toLowerCase() === query.toLowerCase())

        if (match) {
            const upper = match.airportCode.toUpperCase()
            setCode(upper)
            onCodeSelect?.(upper)
        }
    }, [query, airports, onCodeSelect, initialValue])

    const handleChange = (e) => {
        const v = e.target.value
        setQuery(v)
        searchAirports(v)
    }

    return (
        <div>
            <label className="mb-1 block text-sm font-medium">
                {label} <span className="text-red-500">*</span>
            </label>
            <Input name={name} value={query} onChange={handleChange} placeholder="Type airport name or city" required list={`${name}-options`} />
            <datalist id={`${name}-options`}>
                {airports.map((a) => (
                    <option key={a._id} value={a.airportCity}>
                        {a.airportCode} - {a.airportName} ({a.countryName})
                    </option>
                ))}
            </datalist>
            <input type="hidden" name={`${name}Code`} value={code} />
        </div>
    )
}

// ------------------- EditSeriesSegment Component -------------------
export default function EditSeriesSegment() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { airlines } = useAirlines()

    const [loadingData, setLoadingData] = useState(true)
    const [step, setStep] = useState('1')
    const [fareStepData, setFareStepData] = useState(null)

    // Controlled inputs
    const [airlineName, setAirlineName] = useState('')
    const [airlineCode, setAirlineCode] = useState('')
    const [fromCode, setFromCode] = useState('')
    const [toCode, setToCode] = useState('')

    const [segmentAirlineName, setSegmentAirlineName] = useState('')
    const [segmentAirlineCode, setSegmentAirlineCode] = useState('')

    // 1. Fetch and Map Data
    // const baseUrl = 'http://localhost:8003/api'
    const baseUrl = import.meta.env.VITE_BASE_URL
    // console.log(baseUrl)
    useEffect(() => {
        const fetchSegment = async () => {
            try {
                // Use the standard axios.get
                // Make sure to include your full base URL if it's not defined in your environment
                const res = await axios.get(`${baseUrl}/api/series/single/${id}`)

                // Standard axios always wraps the response in a 'data' property
                const data = res.data
                console.log('Fetched Data:', data)

                if (data) {
                    const mappedData = {
                        // --- Step 1 Fields (Mapping from your JSON structure) ---
                        airlineName: data.airlineName || '',
                        airlineCode: data.airlineCode || '', // Mapping from your JSON: airline.code

                        fromCity: data.from?.city || '', // Mapping from your JSON: from.city
                        fromCityCode: data.from?.code || '', // Mapping from your JSON: from.code
                        toCity: data.to?.city || '', // Mapping from your JSON: to.city
                        toCityCode: data.to?.code || '', // Mapping from your JSON: to.code

                        // Defaults for fields not present in your JSON snippet
                        stops: data.stops !== undefined ? String(data.stops) : '0',
                        fareType: data.fareType || 'non-refundable',
                        checkinBaggage: data.checkinBaggage || '15 KG',
                        cabinBaggage: data.cabinBaggage || '7 KG',
                        totalDuration: data.totalDuration || '',
                        adminId: data.adminId || '',

                        // --- Step 2 Fields ---
                        departTime: data.departTime || '', // Mapping: "13:00"
                        arriveTime: data.arriveTime || '', // Mapping: "14:00"
                        airlineNumber: data.airlineNumber || '', // Mapping: "2323"

                        departAirportName: data.from?.city || '',
                        arriveAirportName: data.to?.city || '',

                        fareClass: data.fareClass || '',

                        // Segment specific airline
                        segmentAirlineName: data.airline?.name || '',
                        segmentAirlineCode: data.airline?.code || '',

                        // Fallbacks for cities
                        departCity: data.from?.city || '',
                        arriveCity: data.to?.city || '',
                        departTerminal: data.depart || '',
                        arriveTerminal: data.arrive || '',

                        // Other fields
                        departAirportCode: data.from?.code || '',
                        arriveAirportCode: data.to?.code || '',
                        fareId: data.fareId || '', // Mapping: "AKM005"
                        id: data._id, // Mapping: "6957e4b293726f1a101a14f7"
                    }
                    console.log(data.totalDuration)

                    // Update the consolidated state
                    setFareStepData(mappedData)

                    // Update individual states to reflect in the UI/Inputs immediately
                    setAirlineName(mappedData.airlineName)
                    setFromCode(mappedData.fromCityCode)
                    setToCode(mappedData.toCityCode)
                    setSegmentAirlineName(mappedData.segmentAirlineName)
                    setSegmentAirlineCode(mappedData.segmentAirlineCode)
                }
            } catch (error) {
                console.error('Axios Fetch Error:', error)
                toast.error('Failed to fetch segment details')
            } finally {
                setLoadingData(false)
            }
        }

        if (id) {
            fetchSegment()
        }
    }, [id])

    // 2. Auto-fill Airline Codes from List
    useEffect(() => {
        if (!airlineName) return
        const matched = airlines.find((a) => a.name.toLowerCase() === airlineName.toLowerCase())
        if (matched) setAirlineCode(matched.code.toUpperCase())
    }, [airlineName, airlines])

    useEffect(() => {
        if (!segmentAirlineName) return
        const matched = airlines.find((a) => a.name.toLowerCase() === segmentAirlineName.toLowerCase())
        if (matched) setSegmentAirlineCode(matched.code.toUpperCase())
    }, [segmentAirlineName, airlines])

    // 3. Form Submit Handlers
    const handleStep1Submit = (e) => {
        e.preventDefault()
        const formData = new FormData(e.target)
        const data = Object.fromEntries(formData)

        // Basic Validation
        const required = ['airlineName', 'fromCity', 'toCity', 'stops', 'checkinBaggage', 'cabinBaggage']
        for (let f of required) {
            if (!data[f]?.trim()) {
                toast.warning(`Please fill required field: ${f}`)
                return
            }
        }

        // Merge updates into our state
        // [FIXED] Syncing Step 1 data to Step 2 fields here
        setFareStepData((prev) => ({
            ...prev,
            ...data,
            // Sync From -> Depart
            departCity: data.fromCity,
            departAirportCode: fromCode, // Use the state variable
            departAirportName: data.fromCity, // Sync name as well

            // Sync To -> Arrive
            arriveCity: data.toCity,
            arriveAirportCode: toCode, // Use the state variable
            arriveAirportName: data.toCity, // Sync name as well

            // Total Duration is already captured in `data.totalDuration`,
            // Step 2 will read it from state.

            // Add a timestamp to force Step 2 to re-render and pick up new defaultValues
            _lastUpdated: Date.now(),
        }))
        setStep('2')
    }

    const handleStep2Submit = async (e) => {
        e.preventDefault()
        if (!fareStepData) return toast.error('Step 1 data missing')

        const formData = new FormData(e.target)
        const step2 = Object.fromEntries(formData)

        const required = ['departTime', 'departCity', 'arriveTime', 'arriveCity', 'airlineNumber']
        for (let f of required) {
            if (!step2[f]?.trim()) {
                toast.warning('Please fill all required fields')
                return
            }
        }

        const finalData = {
            // Reconstruct the structure your backend likely expects
            airlineName: fareStepData.airlineName,
            airlineCode: airlineCode || fareStepData.airlineCode,
            from: {
                city: fareStepData.fromCity,
                code: fareStepData.fromCityCode,
            },
            to: {
                city: fareStepData.toCity,
                code: fareStepData.toCityCode,
            },
            airline: {
                name: segmentAirlineName || fareStepData.airlineName,
                code: segmentAirlineCode || fareStepData.airlineCode,
            },
            stops: Number(fareStepData.stops),
            fareType: fareStepData.fareType,
            checkinBaggage: fareStepData.checkinBaggage,
            cabinBaggage: fareStepData.cabinBaggage,
            totalDuration: fareStepData.totalDuration,
            adminId: fareStepData.adminId,
            fareId: fareStepData.fareId, // Keep original ID if needed

            // Segment Details
            departTime: step2.departTime,
            arriveTime: step2.arriveTime,
            airlineNumber: step2.airlineNumber,
            departCity: step2.departCity,
            arriveCity: step2.arriveCity,

            // Optional/Extra fields
            departAirportName: step2.departAirportName,
            departAirportCode: step2.departAirportCode,
            arriveAirportName: step2.arriveAirportName,
            arriveAirportCode: step2.arriveAirportCode,
            depart: step2.departTerminal, // maps to 'departTerminal' input
            arrive: step2.arriveTerminal, // maps to 'arriveTerminal' input
            duration: step2.segmentDuration,
            fareClass: step2.fareClass,
        }

        try {
            await AxiosInstance.put(`/series/edit/${id}`, finalData)
            toast.success('Segment updated successfully!')
            navigate('/series-segment-list')
        } catch (error) {
            console.error(error)
            toast.error('Error while updating')
        }
    }

    if (loadingData) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="animate-spin" />
            </div>
        )
    }

    return (
        <div className="p-4">
            <div className="w-full space-y-4 rounded bg-white px-8 py-6 shadow-xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold">Edit Fare Segment</h1>
                    <Button variant="ghost" onClick={() => navigate(-1)}>
                        Cancel
                    </Button>
                </div>

                <Tabs value={step} className="w-full">
                    <TabsList>
                        <TabsTrigger value="1" onClick={() => setStep('1')}>
                            Step 1 - Basic Details
                        </TabsTrigger>
                        <TabsTrigger value="2" onClick={() => setStep('2')} disabled={!fareStepData}>
                            Step 2 - Segment
                        </TabsTrigger>
                    </TabsList>

                    {/* ---------------- STEP 1 ---------------- */}
                    <TabsContent value="1">
                        <form onSubmit={handleStep1Submit} className="space-y-4">
                            <fieldset className="space-y-2 border p-4">
                                <legend className="bg-main w-fit px-2 text-xl font-bold text-white">Fare Basic Details</legend>
                                <div className="grid grid-cols-2 gap-4">
                                    {/* Airline Name */}
                                    <div>
                                        <label className="font-medium">Airline Name *</label>
                                        <Input name="airlineName" list="airlineList" value={airlineName} onChange={(e) => setAirlineName(e.target.value)} required />
                                        <datalist id="airlineList">
                                            {airlines.map((a) => (
                                                <option key={a._id} value={a.name}>
                                                    {a.code}
                                                </option>
                                            ))}
                                        </datalist>
                                    </div>
                                    <div>
                                        <label>Airline Code</label>
                                        <Input name="airlineCode" readOnly value={airlineCode} />
                                    </div>

                                    {/* FROM */}
                                    <AirportInput
                                        label="From Airport City"
                                        name="fromCity"
                                        initialValue={fareStepData?.fromCity}
                                        initialCode={fareStepData?.fromCityCode}
                                        onCodeSelect={setFromCode}
                                    />
                                    <div>
                                        <label>From Code</label>
                                        <Input readOnly name="fromCityCode" value={fromCode} />
                                    </div>

                                    {/* TO */}
                                    <AirportInput
                                        label="To Airport City"
                                        name="toCity"
                                        initialValue={fareStepData?.toCity}
                                        initialCode={fareStepData?.toCityCode}
                                        onCodeSelect={setToCode}
                                    />
                                    <div>
                                        <label>To Code</label>
                                        <Input readOnly name="toCityCode" value={toCode} />
                                    </div>

                                    {/* STOPS */}
                                    <div>
                                        <label>Stops *</label>
                                        <Select name="stops" defaultValue={fareStepData?.stops} className="w-2" required>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {[0, 1, 2, 3, 4].map((n) => (
                                                    <SelectItem key={n} value={String(n)}>
                                                        {n}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* FARE TYPE */}
                                    <div>
                                        <label>Fare Type</label>
                                        <Select name="fareType" defaultValue={fareStepData?.fareType}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="refundable">Refundable</SelectItem>
                                                <SelectItem value="non-refundable">Non Refundable</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* BAGGAGE */}
                                    <div>
                                        <label>Check-in Baggage *</label>
                                        <Input name="checkinBaggage" required defaultValue={fareStepData?.checkinBaggage} />
                                    </div>
                                    <div>
                                        <label>Cabin Baggage *</label>
                                        <Input name="cabinBaggage" required defaultValue={fareStepData?.cabinBaggage} />
                                    </div>

                                    {/* EXTRA */}
                                    <div>
                                        <label>Total Duration</label>
                                        <Input type="time" name="totalDuration" defaultValue={fareStepData?.totalDuration} />
                                    </div>
                                    <div>
                                        <label>Admin ID</label>
                                        <Input name="adminId" defaultValue={fareStepData?.adminId} />
                                    </div>
                                </div>
                            </fieldset>
                            <Button type="submit">
                                Next <ChevronRight />
                            </Button>
                        </form>
                    </TabsContent>

                    {/* ---------------- STEP 2 ---------------- */}
                    <TabsContent value="2">
                        <form key={fareStepData?._lastUpdated} onSubmit={handleStep2Submit} className="space-y-4">
                            <fieldset className="space-y-2 border p-4">
                                <legend className="bg-main w-fit px-2 text-xl font-bold text-white">Edit Segment</legend>
                                <div className="grid grid-cols-2 gap-4">
                                    {/* DEPART */}
                                    <div>
                                        <label>Depart Time *</label>
                                        <Input name="departTime" type="time" required defaultValue={fareStepData?.departTime} />
                                    </div>
                                    <div>
                                        <label>Depart City *</label>
                                        <Input name="departCity" required defaultValue={fareStepData?.departCity} />
                                    </div>
                                    <div>
                                        <label>Depart Airport Name</label>
                                        <Input name="departAirportName" defaultValue={fareStepData?.departAirportName} />
                                    </div>
                                    <div>
                                        <label>Depart Airport Code</label>
                                        <Input name="departAirportCode" defaultValue={fareStepData?.departAirportCode} />
                                    </div>

                                    {/* ARRIVE */}
                                    <div>
                                        <label>Arrive Time *</label>
                                        <Input name="arriveTime" type="time" required defaultValue={fareStepData?.arriveTime} />
                                    </div>
                                    <div>
                                        <label>Arrive City *</label>
                                        <Input name="arriveCity" required defaultValue={fareStepData?.arriveCity} />
                                    </div>
                                    <div>
                                        <label>Arrive Airport Name</label>
                                        <Input name="arriveAirportName" defaultValue={fareStepData?.arriveAirportName} />
                                    </div>
                                    <div>
                                        <label>Arrive Airport Code</label>
                                        <Input name="arriveAirportCode" defaultValue={fareStepData?.arriveAirportCode} />
                                    </div>

                                    {/* TERMINALS */}
                                    <div>
                                        <label>Depart Terminal</label>
                                        <Input name="departTerminal" defaultValue={fareStepData?.departTerminal} />
                                    </div>
                                    <div>
                                        <label>Arrive Terminal</label>
                                        <Input name="arriveTerminal" defaultValue={fareStepData?.arriveTerminal} />
                                    </div>

                                    {/* FLIGHT DETAILS */}
                                    <div>
                                        <label>Airline Number *</label>
                                        <Input name="airlineNumber" required defaultValue={fareStepData?.airlineNumber} />
                                    </div>
                                    <div>
                                        <label>Duration</label>
                                        <Input name="segmentDuration" type="time" defaultValue={fareStepData?.totalDuration} />
                                    </div>
                                    <div>
                                        <label>Fare Class</label>
                                        <Input name="fareClass" defaultValue={fareStepData?.fareClass} />
                                    </div>
                                </div>
                            </fieldset>

                            <div className="flex justify-between">
                                <Button type="button" onClick={() => setStep('1')}>
                                    <ChevronLeft /> Previous
                                </Button>
                                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                                    Update Segment
                                </Button>
                            </div>
                        </form>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
