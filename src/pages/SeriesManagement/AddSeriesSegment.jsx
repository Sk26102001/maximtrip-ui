'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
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
function AirportInput({ label, name, onCodeSelect }) {
    const [query, setQuery] = useState('')
    const [code, setCode] = useState('')
    const { airports, searchAirports } = useAirports()

    useEffect(() => {
        if (!query) {
            setCode('')
            onCodeSelect?.('')
            return
        }

        const match = airports.find((a) => a.airportCity.toLowerCase() === query.toLowerCase() || a.airportName.toLowerCase() === query.toLowerCase())

        if (match) {
            const upper = match.airportCode.toUpperCase()
            setCode(upper)
            onCodeSelect?.(upper)
        }
    }, [query, airports, onCodeSelect])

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

export default function AddSeriesSegment() {
    const navigate = useNavigate()
    const { airlines } = useAirlines()
    const [step, setStep] = useState('1')
    const [fareStepData, setFareStepData] = useState(null)
    const [airlineName, setAirlineName] = useState('')
    const [airlineCode, setAirlineCode] = useState('')

    const [fromCode, setFromCode] = useState('')
    const [toCode, setToCode] = useState('')

    const [segmentAirlineName, setSegmentAirlineName] = useState('')
    const [segmentAirlineCode, setSegmentAirlineCode] = useState('')

    useEffect(() => {
        const matched = airlines.find((a) => a.name.toLowerCase() === airlineName.toLowerCase())
        setAirlineCode(matched ? matched.code.toUpperCase() : '')
    }, [airlineName, airlines])

    useEffect(() => {
        const matched = airlines.find((a) => a.name.toLowerCase() === segmentAirlineName.toLowerCase())
        setSegmentAirlineCode(matched ? matched.code.toUpperCase() : '')
    }, [segmentAirlineName, airlines])

    const handleStep1Submit = (e) => {
        e.preventDefault()
        const formData = new FormData(e.target)
        const data = Object.fromEntries(formData)

        const required = ['airlineName', 'fromCity', 'toCity', 'stops', 'checkinBaggage', 'cabinBaggage']
        for (let f of required) {
            if (!data[f]?.trim()) {
                toast.warning('Please fill all required fields')
                return
            }
        }

        setFareStepData(data)
        setStep('2')
    }

    const handleStep2Submit = async (e) => {
        e.preventDefault()

        if (!fareStepData) {
            toast.error('Step 1 data missing (logic error)')
            return
        }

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
            airlineName: fareStepData.airlineName,
            airlineCode: fareStepData.airlineCode,
            from: {
                city: fareStepData.fromCity,
                code: fareStepData.fromCityCode,
            },
            to: {
                city: fareStepData.toCity,
                code: fareStepData.toCityCode,
            },
            stops: fareStepData.stops,
            fareType: fareStepData.fareType || 'economy',
            checkinBaggage: fareStepData.checkinBaggage,
            cabinBaggage: fareStepData.cabinBaggage,
            totalDuration: fareStepData.totalDuration || '',
            adminId: fareStepData.adminId || '',
            departTime: step2.departTime,
            departCity: step2.departCity,
            arriveTime: step2.arriveTime,
            arriveCity: step2.arriveCity,
            airline: {
                name: segmentAirlineName || fareStepData.airlineName,
                code: segmentAirlineCode || fareStepData.airlineCode,
            },
            airlineNumber: step2.airlineNumber,
            duration: step2.segmentDuration || '',
            fareClass: step2.fareClass || '',
            depart: step2.departTerminal || '',
            arrive: step2.arriveTerminal || '',
            departAirportName: step2.departAirportName || '',
            departAirportCode: step2.departAirportCode || '',
            arriveAirportName: step2.arriveAirportName || '',
            arriveAirportCode: step2.arriveAirportCode || '',
        }

        try {
            await AxiosInstance.post('/series/add-segment', finalData)
            toast.success('Segment added successfully!')
            navigate('/series-segment-list')
        } catch (error) {
            toast.error('Error while adding')
        }
    }

    return (
        <div className="p-3 md:p-4">
            <div className="w-full space-y-4 rounded bg-white p-4 shadow-xl md:px-8 md:py-6">
                <h1 className="text-lg font-bold md:text-xl">Add New Fare</h1>

                <Tabs value={step} className="w-full" keepMounted disablePortal>
                    <TabsList className="flex h-auto flex-wrap md:flex-nowrap">
                        <TabsTrigger value="1" className="mb-1 flex-1 text-xs md:mb-0 md:text-sm">
                            Step 1 - Fare Basic Details
                        </TabsTrigger>
                        <TabsTrigger value="2" disabled={!fareStepData} className="mb-1 flex-1 text-xs md:mb-0 md:text-sm">
                            Step 2 - Add Segment
                        </TabsTrigger>
                    </TabsList>

                    {/* ---------------- STEP 1 ---------------- */}
                    <TabsContent value="1">
                        <form onSubmit={handleStep1Submit} className="space-y-4">
                            <fieldset className="space-y-2 border p-3 md:p-4">
                                <legend className="bg-main w-fit px-2 text-sm font-bold text-white md:text-xl">Fare Basic Details</legend>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
                                    {/* Airline Name */}
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">
                                            Airline Name <span className="text-red-500">*</span>
                                        </label>
                                        <Input
                                            name="airlineName"
                                            list="airlineList"
                                            value={airlineName}
                                            onChange={(e) => setAirlineName(e.target.value)}
                                            required
                                            className="text-sm md:text-base"
                                        />
                                        <datalist id="airlineList">
                                            {airlines.map((a) => (
                                                <option key={a._id} value={a.name}>
                                                    {a.code}
                                                </option>
                                            ))}
                                        </datalist>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Airline Code</label>
                                        <Input name="airlineCode" readOnly value={airlineCode} className="text-sm md:text-base" />
                                    </div>

                                    <AirportInput label="From Airport City" name="fromCity" onCodeSelect={setFromCode} />
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">From Code</label>
                                        <Input readOnly name="fromCityCode" value={fromCode} className="text-sm md:text-base" />
                                    </div>

                                    <AirportInput label="To Airport City" name="toCity" onCodeSelect={setToCode} />
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">To Code</label>
                                        <Input readOnly name="toCityCode" value={toCode} className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Stops *</label>
                                        <Select name="stops" defaultValue="0" required>
                                            <SelectTrigger className="w-full text-sm md:text-base">
                                                <SelectValue placeholder="Select Stops" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="0" className="text-sm">
                                                    0
                                                </SelectItem>
                                                <SelectItem value="1" className="text-sm">
                                                    1
                                                </SelectItem>
                                                <SelectItem value="2" className="text-sm">
                                                    2
                                                </SelectItem>
                                                <SelectItem value="3" className="text-sm">
                                                    3
                                                </SelectItem>
                                                <SelectItem value="4" className="text-sm">
                                                    4
                                                </SelectItem>
                                                <SelectItem value="5" className="text-sm">
                                                    5
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Fare Type</label>
                                        <Select name="fareType" defaultValue="non-refundable">
                                            <SelectTrigger className="w-full text-sm md:text-base">
                                                <SelectValue placeholder="Fare Type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="refundable" className="text-sm">
                                                    Refundable
                                                </SelectItem>
                                                <SelectItem value="non-refundable" className="text-sm">
                                                    Non Refundable
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Check-in Baggage *</label>
                                        <Input name="checkinBaggage" required defaultValue="15 KG" className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Cabin Baggage *</label>
                                        <Input name="cabinBaggage" required defaultValue="7 KG" className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Total Duration</label>
                                        <Input type="time" name="totalDuration" className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Admin ID</label>
                                        <Input name="adminId" className="text-sm md:text-base" />
                                    </div>
                                </div>
                            </fieldset>

                            <Button type="submit" className="w-full md:w-auto">
                                Next <ChevronRight className="ml-1" size={16} />
                            </Button>
                        </form>
                    </TabsContent>

                    {/* ---------------- STEP 2 ---------------- */}
                    <TabsContent value="2">
                        <form onSubmit={handleStep2Submit} className="space-y-4">
                            <fieldset className="space-y-2 border p-3 md:p-4">
                                <legend className="bg-main w-fit px-2 text-sm font-bold text-white md:text-xl">Add Segment</legend>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
                                    {/* Depart Time */}
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Depart Time *</label>
                                        <Input name="departTime" type="time" required className="text-sm md:text-base" />
                                    </div>

                                    {/* ✅ AUTO-FILL FROM CITY */}
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Depart City *</label>
                                        <Input name="departCity" required defaultValue={fareStepData?.fromCity || ''} className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Depart Airport Name</label>
                                        <Input name="departAirportName" defaultValue={fareStepData?.fromCity || ''} className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Depart Airport Code</label>
                                        <Input name="departAirportCode" defaultValue={fareStepData?.fromCityCode || ''} className="text-sm md:text-base" />
                                    </div>

                                    {/* Arrive Time */}
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Arrive Time *</label>
                                        <Input name="arriveTime" type="time" required className="text-sm md:text-base" />
                                    </div>

                                    {/* ✅ AUTO-FILL TO CITY */}
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Arrive City *</label>
                                        <Input name="arriveCity" required defaultValue={fareStepData?.toCity || ''} className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Arrive Airport Name</label>
                                        <Input name="arriveAirportName" defaultValue={fareStepData?.toCity || ''} className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Arrive Airport Code</label>
                                        <Input name="arriveAirportCode" defaultValue={fareStepData?.toCityCode || ''} className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Depart Terminal</label>
                                        <Input name="departTerminal" className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Arrive Terminal</label>
                                        <Input name="arriveTerminal" className="text-sm md:text-base" />
                                    </div>

                                    {/* ✅ AUTO-FILL AIRLINE */}
                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Airline Name *</label>
                                        <Input
                                            name="segmentAirlineName"
                                            list="segmentAirlineList"
                                            defaultValue={fareStepData?.airlineName || ''}
                                            onChange={(e) => setSegmentAirlineName(e.target.value)}
                                            className="text-sm md:text-base"
                                        />
                                        <datalist id="segmentAirlineList">
                                            {airlines.map((a) => (
                                                <option key={a._id} value={a.name}>
                                                    {a.code}
                                                </option>
                                            ))}
                                        </datalist>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Airline Code</label>
                                        <Input readOnly name="segmentAirlineCode" value={segmentAirlineCode || fareStepData?.airlineCode} className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Airline Number *</label>
                                        <Input name="airlineNumber" required className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Duration</label>
                                        <Input name="segmentDuration" type="time" className="text-sm md:text-base" />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium md:font-medium">Fare Class</label>
                                        <Input name="fareClass" className="text-sm md:text-base" />
                                    </div>
                                </div>
                            </fieldset>

                            <div className="flex flex-col gap-3 md:flex-row md:justify-between">
                                <Button type="button" onClick={() => setStep('1')} className="w-full md:w-auto">
                                    <ChevronLeft className="mr-1" size={16} /> Previous
                                </Button>

                                <Button type="submit" className="w-full md:w-auto">
                                    Add Segment
                                </Button>
                            </div>
                        </form>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}

// for responsive

// 'use client'

// import { useEffect, useState } from 'react'
// import { ChevronLeft, ChevronRight } from 'lucide-react'
// import { useNavigate } from 'react-router-dom'
// import { toast } from 'sonner'

// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import useAirlines from '@/hooks/useAirlines'
// import { AxiosInstance } from '@/utils/api'

// // ------------------- useAirports Hook -------------------
// function useAirports() {
//     const [airports, setAirports] = useState([])
//     const [loading, setLoading] = useState(false)

//     const searchAirports = async (query) => {
//         if (!query) return setAirports([])
//         try {
//             setLoading(true)
//             const res = await AxiosInstance.get(`/airports?q=${query}`)
//             setAirports(res?.airports || [])
//         } catch (err) {
//             console.error('Error fetching airports', err?.message || err)
//         } finally {
//             setLoading(false)
//         }
//     }

//     return { airports, searchAirports, loading }
// }

// // ------------------- AirportInput Component -------------------
// function AirportInput({ label, name, onCodeSelect }) {
//     const [query, setQuery] = useState('')
//     const [code, setCode] = useState('')
//     const { airports, searchAirports } = useAirports()

//     useEffect(() => {
//         if (!query) {
//             setCode('')
//             onCodeSelect?.('')
//             return
//         }

//         const match = airports.find((a) => a.airportCity.toLowerCase() === query.toLowerCase() || a.airportName.toLowerCase() === query.toLowerCase())

//         if (match) {
//             const upper = match.airportCode.toUpperCase()
//             setCode(upper)
//             onCodeSelect?.(upper)
//         }
//     }, [query, airports, onCodeSelect])

//     const handleChange = (e) => {
//         const v = e.target.value
//         setQuery(v)
//         searchAirports(v)
//     }

//     return (
//         <div>
//             <label className="mb-1 block text-sm font-medium">
//                 {label} <span className="text-red-500">*</span>
//             </label>
//             <Input name={name} value={query} onChange={handleChange} placeholder="Type airport name or city" required list={`${name}-options`} />
//             <datalist id={`${name}-options`}>
//                 {airports.map((a) => (
//                     <option key={a._id} value={a.airportCity}>
//                         {a.airportCode} - {a.airportName} ({a.countryName})
//                     </option>
//                 ))}
//             </datalist>

//             <input type="hidden" name={`${name}Code`} value={code} />
//         </div>
//     )
// }

// export default function AddSeriesSegment() {
//     const navigate = useNavigate()
//     const { airlines } = useAirlines()
//     const [step, setStep] = useState('1')
//     const [fareStepData, setFareStepData] = useState(null)
//     const [airlineName, setAirlineName] = useState('')
//     const [airlineCode, setAirlineCode] = useState('')

//     const [fromCode, setFromCode] = useState('')
//     const [toCode, setToCode] = useState('')

//     const [segmentAirlineName, setSegmentAirlineName] = useState('')
//     const [segmentAirlineCode, setSegmentAirlineCode] = useState('')

//     useEffect(() => {
//         const matched = airlines.find((a) => a.name.toLowerCase() === airlineName.toLowerCase())
//         setAirlineCode(matched ? matched.code.toUpperCase() : '')
//     }, [airlineName, airlines])

//     useEffect(() => {
//         const matched = airlines.find((a) => a.name.toLowerCase() === segmentAirlineName.toLowerCase())
//         setSegmentAirlineCode(matched ? matched.code.toUpperCase() : '')
//     }, [segmentAirlineName, airlines])

//     const handleStep1Submit = (e) => {
//         e.preventDefault()
//         const formData = new FormData(e.target)
//         const data = Object.fromEntries(formData)

//         const required = ['airlineName', 'fromCity', 'toCity', 'stops', 'checkinBaggage', 'cabinBaggage']
//         for (let f of required) {
//             if (!data[f]?.trim()) {
//                 toast.warning('Please fill all required fields')
//                 return
//             }
//         }

//         setFareStepData(data)
//         setStep('2')
//     }

//     const handleStep2Submit = async (e) => {
//         e.preventDefault()

//         if (!fareStepData) {
//             toast.error('Step 1 data missing (logic error)')
//             return
//         }

//         const formData = new FormData(e.target)
//         const step2 = Object.fromEntries(formData)

//         const required = ['departTime', 'departCity', 'arriveTime', 'arriveCity', 'airlineNumber']
//         for (let f of required) {
//             if (!step2[f]?.trim()) {
//                 toast.warning('Please fill all required fields')
//                 return
//             }
//         }

//         const finalData = {
//             airlineName: fareStepData.airlineName,
//             airlineCode: fareStepData.airlineCode,
//             from: {
//                 city: fareStepData.fromCity,
//                 code: fareStepData.fromCityCode,
//             },
//             to: {
//                 city: fareStepData.toCity,
//                 code: fareStepData.toCityCode,
//             },
//             stops: fareStepData.stops,
//             fareType: fareStepData.fareType || 'economy',
//             checkinBaggage: fareStepData.checkinBaggage,
//             cabinBaggage: fareStepData.cabinBaggage,
//             totalDuration: fareStepData.totalDuration || '',
//             adminId: fareStepData.adminId || '',
//             departTime: step2.departTime,
//             departCity: step2.departCity,
//             arriveTime: step2.arriveTime,
//             arriveCity: step2.arriveCity,
//             airline: {
//                 name: segmentAirlineName || fareStepData.airlineName,
//                 code: segmentAirlineCode || fareStepData.airlineCode,
//             },
//             airlineNumber: step2.airlineNumber,
//             duration: step2.segmentDuration || '',
//             fareClass: step2.fareClass || '',
//             depart: step2.departTerminal || '',
//             arrive: step2.arriveTerminal || '',
//             departAirportName: step2.departAirportName || '',
//             departAirportCode: step2.departAirportCode || '',
//             arriveAirportName: step2.arriveAirportName || '',
//             arriveAirportCode: step2.arriveAirportCode || '',
//         }

//         try {
//             await AxiosInstance.post('/series/add-segment', finalData)
//             toast.success('Segment added successfully!')
//             navigate('/series-segment-list')
//         } catch (error) {
//             toast.error('Error while adding')
//         }
//     }

//     return (
//         <div className="p-4">
//             <div className="w-full space-y-4 rounded bg-white px-8 py-6 shadow-xl">
//                 <h1 className="text-xl font-bold">Add New Fare</h1>

//                 <Tabs value={step} className="w-full" keepMounted disablePortal>
//                     <TabsList>
//                         <TabsTrigger value="1">Step 1 - Fare Basic Details</TabsTrigger>
//                         <TabsTrigger value="2" disabled={!fareStepData}>
//                             Step 2 - Add Segment
//                         </TabsTrigger>
//                     </TabsList>

//                     {/* ---------------- STEP 1 ---------------- */}
//                     <TabsContent value="1">
//                         <form onSubmit={handleStep1Submit} className="space-y-4">
//                             <fieldset className="space-y-2 border p-4">
//                                 <legend className="bg-main w-fit px-2 text-xl font-bold text-white">Fare Basic Details</legend>

//                                 <div className="grid grid-cols-2 gap-4">
//                                     {/* Airline Name */}
//                                     <div>
//                                         <label className="font-medium">
//                                             Airline Name <span className="text-red-500">*</span>
//                                         </label>
//                                         <Input name="airlineName" list="airlineList" value={airlineName} onChange={(e) => setAirlineName(e.target.value)} required />
//                                         <datalist id="airlineList">
//                                             {airlines.map((a) => (
//                                                 <option key={a._id} value={a.name}>
//                                                     {a.code}
//                                                 </option>
//                                             ))}
//                                         </datalist>
//                                     </div>

//                                     <div>
//                                         <label>Airline Code</label>
//                                         <Input name="airlineCode" readOnly value={airlineCode} />
//                                     </div>

//                                     <AirportInput label="From Airport City" name="fromCity" onCodeSelect={setFromCode} />
//                                     <div>
//                                         <label>From Code</label>
//                                         <Input readOnly name="fromCityCode" value={fromCode} />
//                                     </div>

//                                     <AirportInput label="To Airport City" name="toCity" onCodeSelect={setToCode} />
//                                     <div>
//                                         <label>To Code</label>
//                                         <Input readOnly name="toCityCode" value={toCode} />
//                                     </div>

//                                     <div>
//                                         <label>Stops *</label>
//                                         <Select name="stops" defaultValue="0" required>
//                                             <SelectTrigger className="w-full">
//                                                 <SelectValue placeholder="Select Stops" />
//                                             </SelectTrigger>
//                                             <SelectContent>
//                                                 <SelectItem value="0">0</SelectItem>
//                                                 <SelectItem value="1">1</SelectItem>
//                                                 <SelectItem value="2">2</SelectItem>
//                                                 <SelectItem value="3">3</SelectItem>
//                                                 <SelectItem value="4">4</SelectItem>
//                                                 <SelectItem value="5">5</SelectItem>
//                                             </SelectContent>
//                                         </Select>
//                                     </div>

//                                     <div>
//                                         <label>Fare Type</label>
//                                         <Select name="fareType" defaultValue="non-refundable">
//                                             <SelectTrigger className="w-full">
//                                                 <SelectValue placeholder="Fare Type" />
//                                             </SelectTrigger>
//                                             <SelectContent>
//                                                 <SelectItem value="refundable">Refundable</SelectItem>
//                                                 <SelectItem value="non-refundable">Non Refundable</SelectItem>
//                                             </SelectContent>
//                                         </Select>
//                                     </div>

//                                     <div>
//                                         <label>Check-in Baggage *</label>
//                                         <Input name="checkinBaggage" required defaultValue="15 KG" />
//                                     </div>

//                                     <div>
//                                         <label>Cabin Baggage *</label>
//                                         <Input name="cabinBaggage" required defaultValue="7 KG" />
//                                     </div>

//                                     <div>
//                                         <label>Total Duration</label>
//                                         <Input type="time" name="totalDuration" />
//                                     </div>

//                                     <div>
//                                         <label>Admin ID</label>
//                                         <Input name="adminId" />
//                                     </div>
//                                 </div>
//                             </fieldset>

//                             <Button type="submit">
//                                 Next <ChevronRight />
//                             </Button>
//                         </form>
//                     </TabsContent>

//                     {/* ---------------- STEP 2 ---------------- */}
//                     <TabsContent value="2">
//                         <form onSubmit={handleStep2Submit} className="space-y-4">
//                             <fieldset className="space-y-2 border p-4">
//                                 <legend className="bg-main w-fit px-2 text-xl font-bold text-white">Add Segment</legend>

//                                 <div className="grid grid-cols-2 gap-4">
//                                     {/* Depart Time */}
//                                     <div>
//                                         <label>Depart Time *</label>
//                                         <Input name="departTime" type="time" required />
//                                     </div>

//                                     {/* ✅ AUTO-FILL FROM CITY */}
//                                     <div>
//                                         <label>Depart City *</label>
//                                         <Input name="departCity" required defaultValue={fareStepData?.fromCity || ''} />
//                                     </div>

//                                     <div>
//                                         <label>Depart Airport Name</label>
//                                         <Input name="departAirportName" defaultValue={fareStepData?.fromCity || ''} />
//                                     </div>

//                                     <div>
//                                         <label>Depart Airport Code</label>
//                                         <Input name="departAirportCode" defaultValue={fareStepData?.fromCityCode || ''} />
//                                     </div>

//                                     {/* Arrive Time */}
//                                     <div>
//                                         <label>Arrive Time *</label>
//                                         <Input name="arriveTime" type="time" required />
//                                     </div>

//                                     {/* ✅ AUTO-FILL TO CITY */}
//                                     <div>
//                                         <label>Arrive City *</label>
//                                         <Input name="arriveCity" required defaultValue={fareStepData?.toCity || ''} />
//                                     </div>

//                                     <div>
//                                         <label>Arrive Airport Name</label>
//                                         <Input name="arriveAirportName" defaultValue={fareStepData?.toCity || ''} />
//                                     </div>

//                                     <div>
//                                         <label>Arrive Airport Code</label>
//                                         <Input name="arriveAirportCode" defaultValue={fareStepData?.toCityCode || ''} />
//                                     </div>

//                                     <div>
//                                         <label>Depart Terminal</label>
//                                         <Input name="departTerminal" />
//                                     </div>

//                                     <div>
//                                         <label>Arrive Terminal</label>
//                                         <Input name="arriveTerminal" />
//                                     </div>

//                                     {/* ✅ AUTO-FILL AIRLINE */}
//                                     <div>
//                                         <label>Airline Name *</label>
//                                         <Input
//                                             name="segmentAirlineName"
//                                             list="segmentAirlineList"
//                                             defaultValue={fareStepData?.airlineName || ''}
//                                             onChange={(e) => setSegmentAirlineName(e.target.value)}
//                                         />
//                                         <datalist id="segmentAirlineList">
//                                             {airlines.map((a) => (
//                                                 <option key={a._id} value={a.name}>
//                                                     {a.code}
//                                                 </option>
//                                             ))}
//                                         </datalist>
//                                     </div>

//                                     <div>
//                                         <label>Airline Code</label>
//                                         <Input readOnly name="segmentAirlineCode" value={segmentAirlineCode || fareStepData?.airlineCode} />
//                                     </div>

//                                     <div>
//                                         <label>Airline Number *</label>
//                                         <Input name="airlineNumber" required />
//                                     </div>

//                                     <div>
//                                         <label>Duration</label>
//                                         <Input name="segmentDuration" type="time" />
//                                     </div>

//                                     <div>
//                                         <label>Fare Class</label>
//                                         <Input name="fareClass" />
//                                     </div>
//                                 </div>
//                             </fieldset>

//                             <div className="flex justify-between">
//                                 <Button type="button" onClick={() => setStep('1')}>
//                                     <ChevronLeft /> Previous
//                                 </Button>

//                                 <Button type="submit">Add Segment</Button>
//                             </div>
//                         </form>
//                     </TabsContent>
//                 </Tabs>
//             </div>
//         </div>
//     )
// }
