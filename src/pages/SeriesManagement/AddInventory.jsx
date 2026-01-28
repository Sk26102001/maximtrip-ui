import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import DatePicker from '@/components/DatePicker'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AxiosInstance } from '@/utils/api'

const generateDatesBetween = (start, end) => {
    const dates = []
    const current = new Date(start)

    while (current <= end) {
        dates.push(new Date(current))
        current.setDate(current.getDate() + 1)
    }

    return dates
}

export default function AddInventory() {
    const navigate = useNavigate()
    const { id } = useParams()
    const [dateFrom, setDateFrom] = useState(undefined)
    const [travelDates, setTravelDates] = useState([])
    const [basePrice, setBasePrice] = useState(0)
    const [tax, setTax] = useState(0)
    const [totalPrice, setTotalPrice] = useState(0)
    const [series, setSeries] = useState([])

    const [dateTo, setDateTo] = useState(undefined)

    useEffect(() => {
        setTotalPrice(Number(basePrice) + Number(tax))
    }, [basePrice, tax])

    useEffect(() => {
        const fetchSingleFare = async () => {
            try {
                const res = await AxiosInstance.get(`/series/single/${id}`)
                setSeries(res)
            } catch (error) {
                toast.error(error.message)
            }
        }
        fetchSingleFare()
    }, [id])

    useEffect(() => {
        if (dateFrom && dateTo) {
            const dates = generateDatesBetween(dateFrom, dateTo)

            setTravelDates(
                dates.map((date) => ({
                    travelDate: date,
                    groupCode: '',
                    pnr: '',
                    seats: '',
                }))
            )
        }
    }, [dateFrom, dateTo])

    const handleSubmit = async (e) => {
        e.preventDefault()

        const formData = new FormData(e.target)
        const data = Object.fromEntries(formData)
        data.seriesId = id
        data.basePrice = basePrice
        data.tax = tax
        data.totalPrice = totalPrice
        data.dateFrom = dateFrom
        data.dateTo = dateTo
        data.inventoryDates = travelDates
        try {
            const res = await AxiosInstance.post('/series/add-inventory', data)
            if (res.status === 'success') {
                toast.success('Inventory added successfully')
                // navigate('/series-segment-list')
                navigate('/upcoming-fare-list')
            }
        } catch (error) {
            toast.error(error.message)
        }
    }
    return (
        <div className="p-4 md:p-8">
            <div className="w-full space-y-4 rounded bg-white px-4 py-6 shadow-xl md:px-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold md:text-2xl">Add Inventory</h1>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-6">
                        {/* First Table - Card view on mobile */}
                        <div className="hidden md:block">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-100">
                                        <TableHead className="w-[100px] border border-gray-300">Fare ID</TableHead>
                                        <TableHead className="border border-gray-300">Sector</TableHead>
                                        <TableHead className="border border-gray-300">Airline</TableHead>
                                        <TableHead className="border border-gray-300">Depart Date from</TableHead>
                                        <TableHead className="border border-gray-300">Depart Date to</TableHead>
                                        <TableHead className="border border-gray-300">Agency ID</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow>
                                        <TableCell className="border font-medium">{series?.fareId}</TableCell>
                                        <TableCell className="border">
                                            <span className="font-bold">{series?.from?.code}</span> {series?.departTime} → <span className="font-bold">{series?.to?.code}</span>{' '}
                                            {series?.arriveTime}
                                        </TableCell>
                                        <TableCell className="border">
                                            <span className="font-bold text-blue-700">{series?.airline?.name}</span>-{series?.airline?.code}-{series?.airlineNumber}
                                        </TableCell>
                                        <TableCell className="border">
                                            <DatePicker date={dateFrom} setDate={setDateFrom} />
                                        </TableCell>
                                        <TableCell className="border">
                                            <DatePicker date={dateTo} setDate={setDateTo} />
                                        </TableCell>
                                        <TableCell className="border">
                                            <input type="text" name="agencyId" className="w-full border-none outline-none" placeholder="Enter Agency ID" />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>

                        {/* Mobile Card View for First Table */}
                        <div className="space-y-4 rounded-lg border p-4 md:hidden">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-500">Fare ID</label>
                                    <div className="font-medium">{series?.fareId || '-'}</div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-500">Sector</label>
                                    <div>
                                        <span className="font-bold">{series?.from?.code}</span> {series?.departTime} → <span className="font-bold">{series?.to?.code}</span>
                                    </div>
                                </div>
                                <div className="col-span-2 space-y-1">
                                    <label className="text-sm font-medium text-gray-500">Airline</label>
                                    <div>
                                        <span className="font-bold text-blue-700">{series?.airline?.name}</span>-{series?.airline?.code}-{series?.airlineNumber}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500">Depart Date From</label>
                                    <DatePicker date={dateFrom} setDate={setDateFrom} className="w-full" />
                                </div>
                                <br />

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500">Depart Date To</label>
                                    <DatePicker date={dateTo} setDate={setDateTo} className="w-full" />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <label className="text-sm font-medium text-gray-500">Agency ID</label>
                                    <input type="text" name="agencyId" className="w-full rounded border p-2 outline-none" placeholder="Enter Agency ID" />
                                </div>
                            </div>
                        </div>

                        {/* Second Table - Card view on mobile */}
                        <div className="hidden md:block">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-100">
                                        <TableHead className="w-[100px] border border-gray-300">Base Price</TableHead>
                                        <TableHead className="border border-gray-300">Tax</TableHead>
                                        <TableHead className="border border-gray-300">Total Price</TableHead>
                                        <TableHead className="border border-gray-300">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow>
                                        <TableCell className="border p-0 px-1">
                                            <input
                                                value={basePrice}
                                                onChange={(e) => setBasePrice(e.target.value)}
                                                className="w-full border-none outline-none"
                                                placeholder="Enter Best Price"
                                            />
                                        </TableCell>
                                        <TableCell className="border">
                                            <input value={tax} onChange={(e) => setTax(e.target.value)} className="w-full border-none outline-none" placeholder="Enter Tax" />
                                        </TableCell>
                                        <TableCell className="border">
                                            <input
                                                value={totalPrice}
                                                onChange={(e) => setTotalPrice(e.target.value)}
                                                className="w-full border-none outline-none"
                                                defaultValue={0}
                                            />
                                        </TableCell>
                                        <TableCell className="border">
                                            <Select name="status">
                                                <SelectTrigger className="w-full border-none shadow-none outline-none">
                                                    <SelectValue placeholder="Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem className="text-blue-600" value="backend">
                                                        Backend
                                                    </SelectItem>

                                                    <SelectItem className="text-green-600" value="confirmed">
                                                        Confirmed
                                                    </SelectItem>

                                                    <SelectItem className="text-orange-500" value="hold">
                                                        Hold
                                                    </SelectItem>

                                                    <SelectItem className="text-amber-800" value="irop">
                                                        Irop
                                                    </SelectItem>

                                                    <SelectItem className="text-red-600" value="cancelled">
                                                        Cancelled
                                                    </SelectItem>

                                                    <SelectItem className="text-red-600" value="flight-cancelled">
                                                        Flight Cancelled
                                                    </SelectItem>

                                                    <SelectItem className="text-green-600" value="refunded">
                                                        Refunded
                                                    </SelectItem>

                                                    <SelectItem className="text-red-600" value="released">
                                                        Released
                                                    </SelectItem>

                                                    {/* Dark brown / maroon colored options */}
                                                    <SelectItem className="text-rose-900" value="ts">
                                                        TS
                                                    </SelectItem>

                                                    <SelectItem className="text-rose-900" value="tj">
                                                        TJ
                                                    </SelectItem>

                                                    <SelectItem className="text-rose-900" value="ibo">
                                                        IBO
                                                    </SelectItem>

                                                    <SelectItem className="text-rose-900" value="f2f">
                                                        F2F
                                                    </SelectItem>

                                                    <SelectItem className="text-rose-900" value="other">
                                                        Other
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>

                        {/* Mobile Card View for Second Table */}
                        <div className="space-y-4 rounded-lg border p-4 md:hidden">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500">Base Price</label>
                                    <input
                                        value={basePrice}
                                        onChange={(e) => setBasePrice(e.target.value)}
                                        className="w-full rounded border p-2 outline-none"
                                        placeholder="Enter Best Price"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500">Tax</label>
                                    <input value={tax} onChange={(e) => setTax(e.target.value)} className="w-full rounded border p-2 outline-none" placeholder="Enter Tax" />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <label className="text-sm font-medium text-gray-500">Total Price</label>
                                    <input value={totalPrice} onChange={(e) => setTotalPrice(e.target.value)} className="w-full rounded border p-2 outline-none" defaultValue={0} />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <label className="text-sm font-medium text-gray-500">Status</label>
                                    <Select name="status">
                                        <SelectTrigger className="w-full border p-2 shadow-none outline-none">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem className="text-blue-600" value="backend">
                                                Backend
                                            </SelectItem>

                                            <SelectItem className="text-green-600" value="confirmed">
                                                Confirmed
                                            </SelectItem>

                                            <SelectItem className="text-orange-500" value="hold">
                                                Hold
                                            </SelectItem>

                                            <SelectItem className="text-amber-800" value="irop">
                                                Irop
                                            </SelectItem>

                                            <SelectItem className="text-red-600" value="cancelled">
                                                Cancelled
                                            </SelectItem>

                                            <SelectItem className="text-red-600" value="flight-cancelled">
                                                Flight Cancelled
                                            </SelectItem>

                                            <SelectItem className="text-green-600" value="refunded">
                                                Refunded
                                            </SelectItem>

                                            <SelectItem className="text-red-600" value="released">
                                                Released
                                            </SelectItem>

                                            {/* Dark brown / maroon colored options */}
                                            <SelectItem className="text-rose-900" value="ts">
                                                TS
                                            </SelectItem>

                                            <SelectItem className="text-rose-900" value="tj">
                                                TJ
                                            </SelectItem>

                                            <SelectItem className="text-rose-900" value="ibo">
                                                IBO
                                            </SelectItem>

                                            <SelectItem className="text-rose-900" value="f2f">
                                                F2F
                                            </SelectItem>

                                            <SelectItem className="text-rose-900" value="other">
                                                Other
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        {/* Third Table - Card view on mobile */}
                        <div className="hidden md:block">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-100">
                                        <TableHead className="border">Group Request ID</TableHead>
                                        <TableHead className="border">Travel Date</TableHead>
                                        <TableHead className="border">PNR</TableHead>
                                        <TableHead className="border">No. of Seats</TableHead>
                                        <TableHead className="border text-center">Action</TableHead>
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {travelDates.map((row, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="border">
                                                <input
                                                    className="w-full border-none outline-none"
                                                    placeholder="Enter Gr Code"
                                                    value={row.groupCode}
                                                    onChange={(e) => {
                                                        const updated = [...travelDates]
                                                        updated[index].groupCode = e.target.value
                                                        setTravelDates(updated)
                                                    }}
                                                />
                                            </TableCell>

                                            <TableCell className="border text-gray-600">
                                                <span className="whitespace-nowrap">{row.travelDate.toLocaleDateString().split(',')[0]}</span>
                                            </TableCell>

                                            <TableCell className="border">
                                                <input
                                                    className="w-full border-none outline-none"
                                                    placeholder="Enter PNR"
                                                    value={row.pnr}
                                                    onChange={(e) => {
                                                        const updated = [...travelDates]
                                                        updated[index].pnr = e.target.value
                                                        setTravelDates(updated)
                                                    }}
                                                />
                                            </TableCell>

                                            <TableCell className="border">
                                                <input
                                                    className="w-full border-none outline-none"
                                                    placeholder="Enter No. of Seats"
                                                    value={row.seats}
                                                    onChange={(e) => {
                                                        const updated = [...travelDates]
                                                        updated[index].seats = e.target.value
                                                        setTravelDates(updated)
                                                    }}
                                                />
                                            </TableCell>

                                            <TableCell className="border text-center">
                                                <button
                                                    type="button"
                                                    className="text-red-500"
                                                    onClick={() => {
                                                        setTravelDates(travelDates.filter((_, i) => i !== index))
                                                    }}
                                                >
                                                    🗑
                                                </button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Mobile Card View for Third Table */}
                        <div className="space-y-4 md:hidden">
                            {travelDates.map((row, index) => (
                                <div key={index} className="rounded-lg border p-4">
                                    <div className="mb-3 flex items-center justify-between border-b pb-2">
                                        <h3 className="font-medium text-gray-700">Travel Date #{index + 1}</h3>
                                        <button
                                            type="button"
                                            className="text-red-500"
                                            onClick={() => {
                                                setTravelDates(travelDates.filter((_, i) => i !== index))
                                            }}
                                        >
                                            🗑 Delete
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-500">Group Request ID</label>
                                            <input
                                                className="w-full rounded border p-2 outline-none"
                                                placeholder="Enter Gr Code"
                                                value={row.groupCode}
                                                onChange={(e) => {
                                                    const updated = [...travelDates]
                                                    updated[index].groupCode = e.target.value
                                                    setTravelDates(updated)
                                                }}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-500">Travel Date</label>
                                            <div className="rounded border p-2 text-gray-600">{row.travelDate.toLocaleDateString().split(',')[0]}</div>
                                        </div>
                                        <div className="col-span-2 space-y-2">
                                            <label className="text-sm font-medium text-gray-500">PNR</label>
                                            <input
                                                className="w-full rounded border p-2 outline-none"
                                                placeholder="Enter PNR"
                                                value={row.pnr}
                                                onChange={(e) => {
                                                    const updated = [...travelDates]
                                                    updated[index].pnr = e.target.value
                                                    setTravelDates(updated)
                                                }}
                                            />
                                        </div>
                                        <div className="col-span-2 space-y-2">
                                            <label className="text-sm font-medium text-gray-500">No. of Seats</label>
                                            <input
                                                className="w-full rounded border p-2 outline-none"
                                                placeholder="Enter No. of Seats"
                                                value={row.seats}
                                                onChange={(e) => {
                                                    const updated = [...travelDates]
                                                    updated[index].seats = e.target.value
                                                    setTravelDates(updated)
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Button type="submit" className="w-full md:w-auto">
                            Add Inventory
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}

// for responsive

// import { useEffect, useState } from 'react'
// import { useNavigate, useParams } from 'react-router-dom'
// import { toast } from 'sonner'

// import DatePicker from '@/components/DatePicker'
// import { Button } from '@/components/ui/button'
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
// import { AxiosInstance } from '@/utils/api'

// const generateDatesBetween = (start, end) => {
//     const dates = []
//     const current = new Date(start)

//     while (current <= end) {
//         dates.push(new Date(current))
//         current.setDate(current.getDate() + 1)
//     }

//     return dates
// }

// export default function AddInventory() {
//     const navigate = useNavigate()
//     const { id } = useParams()
//     const [dateFrom, setDateFrom] = useState(undefined)
//     const [travelDates, setTravelDates] = useState([])
//     const [basePrice, setBasePrice] = useState(0)
//     const [tax, setTax] = useState(0)
//     const [totalPrice, setTotalPrice] = useState(0)
//     const [series, setSeries] = useState([])

//     const [dateTo, setDateTo] = useState(undefined)

//     useEffect(() => {
//         setTotalPrice(Number(basePrice) + Number(tax))
//     }, [basePrice, tax])

//     useEffect(() => {
//         const fetchSingleFare = async () => {
//             try {
//                 const res = await AxiosInstance.get(`/series/single/${id}`)
//                 setSeries(res)
//             } catch (error) {
//                 toast.error(error.message)
//             }
//         }
//         fetchSingleFare()
//     }, [id])

//     useEffect(() => {
//         if (dateFrom && dateTo) {
//             const dates = generateDatesBetween(dateFrom, dateTo)

//             setTravelDates(
//                 dates.map((date) => ({
//                     travelDate: date,
//                     groupCode: '',
//                     pnr: '',
//                     seats: '',
//                 }))
//             )
//         }
//     }, [dateFrom, dateTo])

//     const handleSubmit = async (e) => {
//         e.preventDefault()

//         const formData = new FormData(e.target)
//         const data = Object.fromEntries(formData)
//         data.seriesId = id
//         data.basePrice = basePrice
//         data.tax = tax
//         data.totalPrice = totalPrice
//         data.dateFrom = dateFrom
//         data.dateTo = dateTo
//         data.inventoryDates = travelDates
//         try {
//             const res = await AxiosInstance.post('/series/add-inventory', data)
//             if (res.status === 'success') {
//                 toast.success('Inventory added successfully')
//                 // navigate('/series-segment-list')
//                 navigate('/upcoming-fare-list')
//             }
//         } catch (error) {
//             toast.error(error.message)
//         }
//     }
//     return (
//         <div className="p-8">
//             <div className="w-full space-y-4 rounded bg-white px-8 py-6 shadow-xl">
//                 <div className="flex items-center justify-between">
//                     <h1 className="text-2xl font-bold">Add Inventory</h1>
//                 </div>
//                 <form onSubmit={handleSubmit}>
//                     <div className="space-y-2">
//                         <Table>
//                             <TableHeader>
//                                 <TableRow className="bg-gray-100">
//                                     <TableHead className="w-[100px] rounded border border-gray-300">Fare ID</TableHead>
//                                     <TableHead className="rounded border border-gray-300">Sector</TableHead>
//                                     <TableHead className="rounded border border-gray-300">Airline</TableHead>
//                                     {/* <TableHead className="rounded border border-gray-300">Fare Validity</TableHead> */}
//                                     <TableHead className="rounded border border-gray-300">Depart Date from</TableHead>
//                                     <TableHead className="rounded border border-gray-300">Depart Date to</TableHead>
//                                     <TableHead className="rounded border border-gray-300">Agency ID</TableHead>
//                                 </TableRow>
//                             </TableHeader>
//                             <TableBody>
//                                 <TableRow>
//                                     <TableCell className="rounded border font-medium">{series?.fareId}</TableCell>
//                                     <TableCell className="rounded border">
//                                         <span className="font-bold">{series?.from?.code}</span> {series?.departTime} → <span className="font-bold">{series?.to?.code}</span>{' '}
//                                         {series?.arriveTime}
//                                     </TableCell>
//                                     <TableCell className="rounded border">
//                                         <span className="font-bold text-blue-700">{series?.airline?.name}</span>-{series?.airline?.code}-{series?.airlineNumber}
//                                     </TableCell>
//                                     <TableCell className="rounded border">
//                                         <DatePicker date={dateFrom} setDate={setDateFrom} />
//                                     </TableCell>
//                                     <TableCell className="rounded border">
//                                         <DatePicker date={dateTo} setDate={setDateTo} />
//                                     </TableCell>
//                                     <TableCell className="rounded border">
//                                         <input type="text" name="agencyId" className="border-none outline-none" placeholder="Enter Agency ID" />
//                                     </TableCell>
//                                 </TableRow>
//                             </TableBody>
//                         </Table>
//                         <Table>
//                             <TableHeader>
//                                 <TableRow className="bg-gray-100">
//                                     <TableHead className="w-[100px] rounded border border-gray-300">Base Price</TableHead>
//                                     <TableHead className="rounded border border-gray-300">Tax</TableHead>
//                                     <TableHead className="rounded border border-gray-300">Total Price</TableHead>
//                                     <TableHead className="rounded border border-gray-300">Status</TableHead>
//                                 </TableRow>
//                             </TableHeader>
//                             <TableBody>
//                                 <TableRow>
//                                     <TableCell className="rounded border p-0 px-1 font-medium">
//                                         <input
//                                             value={basePrice}
//                                             onChange={(e) => setBasePrice(e.target.value)}
//                                             className="border-none outline-none"
//                                             placeholder="Enter Best Price"
//                                         />
//                                     </TableCell>
//                                     <TableCell className="rounded border">
//                                         {' '}
//                                         <input value={tax} onChange={(e) => setTax(e.target.value)} className="border-none outline-none" placeholder="Enter Tax" />
//                                     </TableCell>
//                                     <TableCell className="rounded border">
//                                         {' '}
//                                         <input value={totalPrice} onChange={(e) => setTotalPrice(e.target.value)} className="border-none outline-none" defaultValue={0} />
//                                     </TableCell>
//                                     {/* <TableCell className="rounded border">
//                                         <input name="infantPrice" type="text" className="border-none outline-none" placeholder="Enter Infant Price" />
//                                     </TableCell> */}
//                                     <TableCell className="rounded border">
//                                         <Select name="status">
//                                             <SelectTrigger className="border-none shadow-none outline-none">
//                                                 <SelectValue placeholder="Status" />
//                                             </SelectTrigger>
//                                             <SelectContent>
//                                                 <SelectItem className="text-blue-600" value="backend">
//                                                     Backend
//                                                 </SelectItem>

//                                                 <SelectItem className="text-green-600" value="confirmed">
//                                                     Confirmed
//                                                 </SelectItem>

//                                                 <SelectItem className="text-orange-500" value="hold">
//                                                     Hold
//                                                 </SelectItem>

//                                                 <SelectItem className="text-amber-800" value="irop">
//                                                     Irop
//                                                 </SelectItem>

//                                                 <SelectItem className="text-red-600" value="cancelled">
//                                                     Cancelled
//                                                 </SelectItem>

//                                                 <SelectItem className="text-red-600" value="flight-cancelled">
//                                                     Flight Cancelled
//                                                 </SelectItem>

//                                                 <SelectItem className="text-green-600" value="refunded">
//                                                     Refunded
//                                                 </SelectItem>

//                                                 <SelectItem className="text-red-600" value="released">
//                                                     Released
//                                                 </SelectItem>

//                                                 {/* Dark brown / maroon colored options */}
//                                                 <SelectItem className="text-rose-900" value="ts">
//                                                     TS
//                                                 </SelectItem>

//                                                 <SelectItem className="text-rose-900" value="tj">
//                                                     TJ
//                                                 </SelectItem>

//                                                 <SelectItem className="text-rose-900" value="ibo">
//                                                     IBO
//                                                 </SelectItem>

//                                                 <SelectItem className="text-rose-900" value="f2f">
//                                                     F2F
//                                                 </SelectItem>

//                                                 <SelectItem className="text-rose-900" value="other">
//                                                     Other
//                                                 </SelectItem>
//                                             </SelectContent>
//                                         </Select>
//                                     </TableCell>
//                                 </TableRow>
//                             </TableBody>
//                         </Table>

//                         <Table>
//                             <TableHeader>
//                                 <TableRow className="bg-gray-100">
//                                     <TableHead className="rounded border">Group Request ID</TableHead>
//                                     <TableHead className="rounded border">Travel Date</TableHead>
//                                     <TableHead className="rounded border">PNR</TableHead>
//                                     <TableHead className="rounded border">No. of Seats</TableHead>
//                                     <TableHead className="rounded border text-center">Action</TableHead>
//                                 </TableRow>
//                             </TableHeader>

//                             <TableBody>
//                                 {travelDates.map((row, index) => (
//                                     <TableRow key={index}>
//                                         <TableCell className="rounded border">
//                                             <input
//                                                 className="w-full border-none outline-none"
//                                                 placeholder="Enter Gr Code"
//                                                 value={row.groupCode}
//                                                 onChange={(e) => {
//                                                     const updated = [...travelDates]
//                                                     updated[index].groupCode = e.target.value
//                                                     setTravelDates(updated)
//                                                 }}
//                                             />
//                                         </TableCell>

//                                         <TableCell className="rounded border text-gray-600">{row.travelDate.toLocaleDateString().split(',')[0]}</TableCell>

//                                         <TableCell className="rounded border">
//                                             <input
//                                                 className="w-full border-none outline-none"
//                                                 placeholder="Enter PNR"
//                                                 value={row.pnr}
//                                                 onChange={(e) => {
//                                                     const updated = [...travelDates]
//                                                     updated[index].pnr = e.target.value
//                                                     setTravelDates(updated)
//                                                 }}
//                                             />
//                                         </TableCell>

//                                         <TableCell className="rounded border">
//                                             <input
//                                                 className="w-full border-none outline-none"
//                                                 placeholder="Enter No. of Seats"
//                                                 value={row.seats}
//                                                 onChange={(e) => {
//                                                     const updated = [...travelDates]
//                                                     updated[index].seats = e.target.value
//                                                     setTravelDates(updated)
//                                                 }}
//                                             />
//                                         </TableCell>

//                                         <TableCell className="rounded border text-center">
//                                             <button
//                                                 type="button"
//                                                 className="text-red-500"
//                                                 onClick={() => {
//                                                     setTravelDates(travelDates.filter((_, i) => i !== index))
//                                                 }}
//                                             >
//                                                 🗑
//                                             </button>
//                                         </TableCell>
//                                     </TableRow>
//                                 ))}
//                             </TableBody>
//                         </Table>

//                         <Button type="submit">Add Inventory</Button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     )
// }
