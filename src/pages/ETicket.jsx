import React, { useEffect, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { useSearchParams } from 'react-router-dom'

import { AxiosInstance } from '@/utils/api'

export default function ETicket() {
    const [params] = useSearchParams()
    const passengerId = params.get('pid')
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchTicketData = async () => {
            try {
                const res = await AxiosInstance.get(`/tickets/e-ticket/${passengerId}`)
                setData(res.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        if (passengerId) fetchTicketData()
    }, [passengerId])

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="animate-pulse text-lg font-medium text-blue-600">Loading your E-Ticket...</div>
            </div>
        )
    }

    if (!data) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="rounded-lg bg-white p-8 font-medium text-red-600 shadow-sm">E-Ticket not found</div>
            </div>
        )
    }

    const { passenger, flight, journey, pricing } = data

    const qrValue = `
Passenger Name: ${passenger.title} ${passenger.firstName} ${passenger.lastName}
PNR: ${journey.pnr}
Sector: ${flight.from.code}-${flight.to.code}
Travel Date: ${new Date(journey.travelDate).toLocaleDateString('en-GB')}
Departure Time: ${flight.departTime}
`.trim()

    // For infant
    const infant = passenger?.infant
    const isValidInfant = infant && infant.title && infant.firstName && infant.lastName && infant.dob && typeof infant.price === 'number'

    // Generate QR value for infant if exists
    const infantQrValue = isValidInfant
        ? `
Infant Name: ${infant.title} ${infant.firstName} ${infant.lastName}
PNR: ${journey.pnr}
Sector: ${flight.from.code}-${flight.to.code}
Travel Date: ${new Date(journey.travelDate).toLocaleDateString('en-GB')}
Departure Time: ${flight.departTime}
Type: INFANT
`.trim()
        : ''

    const finalTotal = passenger.price + (isValidInfant ? infant.price : 0)

    return (
        <div className="min-h-screen bg-slate-50 p-3 sm:p-4 md:p-6 lg:p-8 xl:p-10 print:bg-white print:p-0">
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @media print {
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
                @media (max-width: 640px) {
                    .responsive-table {
                        display: block;
                        overflow-x: auto;
                        white-space: nowrap;
                        -webkit-overflow-scrolling: touch;
                    }
                }
            `,
                }}
            />

            {/* Action Bar */}
            <div className="mx-auto mb-4 flex max-w-5xl flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
                <h1 className="text-lg font-semibold text-slate-800 sm:text-xl">E-Ticket Management</h1>
                <div className="flex gap-2">
                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 rounded bg-green-600 px-3 py-1.5 text-xs font-bold text-white shadow transition-all hover:bg-green-700 active:scale-95 sm:px-4 sm:py-2"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="sm:h-4 sm:w-4"
                        >
                            <polyline points="6 9 6 2 18 2 18 9"></polyline>
                            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                            <rect x="6" y="14" width="12" height="8"></rect>
                        </svg>
                        <span className="xs:inline hidden">Print Ticket</span>
                        <span className="xs:hidden">Print</span>
                    </button>
                </div>
            </div>

            {/* Main Ticket Container */}
            <div className="mx-auto max-w-5xl border-t-4 border-red-500 bg-white p-4 shadow-xl sm:p-5 md:p-6 print:border-none print:shadow-none">
                {/* Header */}
                <div className="mb-4 flex flex-col gap-3 border-b border-red-500 pb-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col">
                        <h2 className="text-lg font-black text-slate-800 sm:text-xl">MaximTrip</h2>
                        <div className="text-xs text-slate-600 sm:text-sm">
                            <p>Email: sales@maximtrip.in | Phone: 9797996250</p>
                            <p className="break-words">Alluchi Bagh Sector A, Near Khadi Mill Road SRINAGAR</p>
                        </div>
                    </div>
                    <div className="mb-2 self-start">
                        <img src="/assets/login.jpeg" alt="Maximtrip" className="h-8 w-auto object-contain sm:h-10" />
                    </div>
                </div>

                {/* Route Header */}
                <div className="mb-4 flex flex-col gap-2 rounded border-2 border-red-600 bg-gray-100 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-[10px] text-white">✓</span>
                        <span className="text-xs font-bold uppercase sm:text-sm">
                            {flight.from.city} to {flight.to.city}
                        </span>
                        <span className="text-sm font-bold text-green-600 sm:text-[15px]">
                            {new Date(journey.travelDate).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' })}
                        </span>
                    </div>
                    <p className="text-[10px] font-medium text-red-500 italic sm:text-[11px]">*Please verify flight timings & terminal info with the airlines</p>
                </div>

                {/* Booking & PNR */}
                <div className="mb-6 flex flex-col gap-4 border-b border-red-500 pb-4 sm:grid sm:grid-cols-2">
                    <div className="text-xs leading-relaxed text-slate-500 sm:text-sm">
                        <p>Booking Time: {new Date().toLocaleString()}</p>
                        <p>
                            Booking Status: <span className="font-bold text-green-600 uppercase">{passenger.status}</span>
                        </p>
                        <p>
                            Booking ID: <span className="font-bold text-black uppercase">{passenger.bookingId}</span>
                        </p>
                    </div>
                    <div className="flex flex-col items-center justify-center gap-4 border-l-0 border-red-600 pl-0 sm:flex-row sm:gap-15 sm:border-l-3 sm:pl-6">
                        <div className="text-center">
                            <p className="mb-1 text-xs font-bold text-slate-500 uppercase sm:mb-2 sm:text-sm">Airline</p>
                            <p className="text-sm font-black text-blue-900 italic sm:text-base">{flight.airlineName}</p>
                        </div>
                        <div className="text-center">
                            <p className="mb-1 text-xs font-bold text-slate-500 uppercase sm:text-sm">Airline PNR</p>
                            <p className="rounded border-2 border-slate-800 px-3 py-1 text-sm font-black tracking-widest sm:text-base">{journey.pnr}</p>
                        </div>
                    </div>
                </div>

                <p className="mb-4 text-center text-[9px] font-medium tracking-wider text-slate-400 uppercase italic sm:text-[10px]">
                    Thank you for booking with us. This is your E-ticket. We Wish you a pleasant journey.
                </p>

                {/* Itinerary Details */}
                <div className="mb-6">
                    <h3 className="rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-xs font-bold tracking-wider text-black uppercase sm:text-sm">Itinerary Details</h3>
                    <div className="responsive-table">
                        <table className="w-full min-w-[600px] border-collapse text-center text-xs sm:text-[13px]">
                            <thead>
                                <tr className="border-b font-bold text-slate-500">
                                    <th className="p-2">Flight</th>
                                    <th className="p-2">Fare Class</th>
                                    <th className="p-2">Type</th>
                                    <th className="p-2 text-left">Depart</th>
                                    <th className="p-2 text-left">Arrive</th>
                                    <th className="p-2 text-left">Agent</th>
                                    <th className="p-2">Duration</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b">
                                    <td className="p-2 font-bold">
                                        {flight.airlineCode}-{flight.airlineNumber}
                                    </td>
                                    <td className="p-2 font-bold">{flight.fareClass || 'AK'}</td>
                                    <td className="p-2 font-medium text-red-500 italic">{flight.fareType}</td>
                                    <td className="p-2 text-left">
                                        <p className="font-bold">
                                            {flight.from.city} ({flight.from.code || 'SXR'})
                                        </p>
                                        <p className="text-slate-500">
                                            {new Date(journey.travelDate).toLocaleDateString('en-GB')} {flight.departTime}
                                        </p>
                                    </td>
                                    <td className="p-2 text-left">
                                        <p className="font-bold">
                                            {flight.to.city} ({flight.to.code || 'DEL'})
                                        </p>
                                        <p className="text-slate-500">
                                            {new Date(journey.travelDate).toLocaleDateString('en-GB')} {flight.arriveTime}
                                        </p>
                                    </td>
                                    <td className="p-2 text-left">
                                        <p className="font-bold">{passenger.agentName}</p>
                                        <p className="text-slate-500">{passenger.companyMobile}</p>
                                    </td>
                                    <td className="p-2 font-bold">{flight.duration || '02:05m'}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Passenger Table with QR codes */}
                <div className="mb-6">
                    <h3 className="rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-xs font-bold tracking-wider text-black uppercase sm:text-sm">
                        Passenger(s) Detail {isValidInfant ? 2 : 1}
                    </h3>

                    <div className="responsive-table">
                        <table className="w-full min-w-[700px] border-collapse text-center text-xs sm:text-[13px]">
                            <thead>
                                <tr className="border-b font-bold text-slate-500 uppercase">
                                    <th className="p-2">Sr</th>
                                    <th className="p-2">Name</th>
                                    <th className="p-2">Sector</th>
                                    <th className="p-2">PNR, Ticket No.</th>
                                    <th className="p-2">QR Code</th>
                                    <th className="p-2">Baggage</th>
                                    <th className="p-2">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b align-middle">
                                    <td className="p-2">1</td>
                                    <td className="p-2">
                                        <p className="text-[13px] font-bold sm:text-[14px]">
                                            {passenger.title} {passenger.firstName} {passenger.lastName}
                                        </p>
                                        <p className="text-[10px] text-slate-400 sm:text-[11px]">{passenger.bookingId || 'No contact'}</p>
                                    </td>
                                    <td className="p-2 font-medium uppercase">
                                        {flight.from?.code}-{flight.to?.code}
                                    </td>
                                    <td className="p-2">
                                        <div className="mx-auto w-fit rounded border border-slate-300 px-2 py-0.5 text-xs font-bold uppercase sm:text-sm">{journey.pnr}</div>
                                    </td>
                                    <td className="p-2">
                                        <div className="mx-auto flex flex-col items-center justify-center">
                                            <div className="border-slate-300 bg-white p-1 sm:p-2">
                                                <QRCodeCanvas
                                                    value={qrValue}
                                                    size={60}
                                                    level="M"
                                                    includeMargin={false}
                                                    bgColor="#FFFFFF"
                                                    fgColor="#000000"
                                                    className="sm:size-[75px]"
                                                    imageSettings={{
                                                        src: '',
                                                        height: 20,
                                                        width: 20,
                                                        excavate: true,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-2 font-bold text-black">
                                        {flight.baggageTo}/{flight.baggageFrom}
                                    </td>
                                    <td className="p-2 font-bold text-green-600 uppercase italic">{passenger.status}</td>
                                </tr>

                                {isValidInfant && (
                                    <tr className="border-b bg-slate-50 align-middle">
                                        <td className="p-2">2</td>
                                        <td className="p-2">
                                            <p className="text-[13px] font-bold sm:text-[14px]">
                                                {infant.title} {infant.firstName} {infant.lastName}
                                            </p>
                                            <p className="text-[10px] text-slate-400 sm:text-[11px]">DOB: {new Date(infant.dob).toLocaleDateString('en-GB')}</p>
                                        </td>
                                        <td className="p-2 font-medium uppercase">
                                            {flight.from?.code}-{flight.to?.code}
                                        </td>
                                        <td className="p-2">
                                            <div className="mx-auto w-fit rounded border border-slate-300 px-2 py-0.5 text-xs font-bold uppercase sm:text-sm">{journey.pnr}</div>
                                        </td>
                                        <td className="p-2"></td>
                                        <td className="p-2 font-bold text-black">No Seat</td>
                                        <td className="p-2 font-bold text-blue-600 uppercase italic">INFANT</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Fare Summary */}
                <div className="mb-6">
                    <h3 className="rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-xs font-bold text-slate-700 uppercase sm:text-sm">Fare Summary</h3>
                    <div className="divide-y text-xs sm:text-[13px]">
                        <div className="flex justify-between p-2">
                            <span>Passenger Fare</span>
                            <span className="font-medium">{passenger.price}</span>
                        </div>
                        {isValidInfant && (
                            <div className="flex justify-between p-2">
                                <span>Infant Fare (+)</span>
                                <span className="font-medium">{infant.price}</span>
                            </div>
                        )}
                        <div className="flex justify-between bg-slate-100 p-2 text-sm font-black sm:text-[14px]">
                            <span>Total Fare</span>
                            <span>{finalTotal}</span>
                        </div>
                    </div>
                </div>

                {/* Important Information */}
                <div className="border-t-2 border-slate-200 pt-4">
                    <h3 className="mb-2 rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-xs font-bold text-red-600 uppercase sm:text-sm">Important Information</h3>
                    <ol className="list-decimal pl-5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                        <li>You must web check-in on the airline website and obtain a boarding pass.</li>
                        <li>You must download & register on the Aarogya Setu App and carry a valid ID.</li>
                        <li>It is mandatory to wear a mask and carry other protective gear.</li>
                        <li>Reach the terminal at least 2 hours prior to departure for domestic flight.</li>
                        <li>Date & Time is calculated based on the local time of the city/destination.</li>
                        <li>Use the Airline PNR for all Correspondence directly with the Airline.</li>
                    </ol>
                    <p className="mt-4 text-center text-xs font-black text-red-600 uppercase">Ticket is fully {flight.fareType}</p>
                </div>
            </div>
        </div>
    )
}

// for responsive

// import React, { useEffect, useState } from 'react'
// import { QRCodeCanvas } from 'qrcode.react'
// import { useSearchParams } from 'react-router-dom'

// import { AxiosInstance } from '@/utils/api'

// export default function ETicket() {
//     const [params] = useSearchParams()
//     const passengerId = params.get('pid')
//     const [data, setData] = useState(null)
//     const [loading, setLoading] = useState(true)

//     useEffect(() => {
//         const fetchTicketData = async () => {
//             try {
//                 const res = await AxiosInstance.get(`/tickets/e-ticket/${passengerId}`)
//                 // console.log(res.data)
//                 setData(res.data)
//             } catch (err) {
//                 console.error(err)
//             } finally {
//                 setLoading(false)
//             }
//         }
//         if (passengerId) fetchTicketData()
//     }, [passengerId])

//     if (loading) {
//         return (
//             <div className="flex min-h-screen items-center justify-center bg-gray-50">
//                 <div className="animate-pulse text-lg font-medium text-blue-600">Loading your E-Ticket...</div>
//             </div>
//         )
//     }

//     if (!data) {
//         return (
//             <div className="flex min-h-screen items-center justify-center bg-gray-50">
//                 <div className="rounded-lg bg-white p-8 font-medium text-red-600 shadow-sm">E-Ticket not found</div>
//             </div>
//         )
//     }

//     const { passenger, flight, journey, pricing } = data

//     const qrValue = `
// Passenger Name: ${passenger.title} ${passenger.firstName} ${passenger.lastName}
// PNR: ${journey.pnr}
// Sector: ${flight.from.code}-${flight.to.code}
// Travel Date: ${new Date(journey.travelDate).toLocaleDateString('en-GB')}
// Departure Time: ${flight.departTime}
// `.trim()

//     // For infant
//     const infant = passenger?.infant
//     const isValidInfant = infant && infant.title && infant.firstName && infant.lastName && infant.dob && typeof infant.price === 'number'

//     // Generate QR value for infant if exists
//     const infantQrValue = isValidInfant
//         ? `
// Infant Name: ${infant.title} ${infant.firstName} ${infant.lastName}
// PNR: ${journey.pnr}
// Sector: ${flight.from.code}-${flight.to.code}
// Travel Date: ${new Date(journey.travelDate).toLocaleDateString('en-GB')}
// Departure Time: ${flight.departTime}
// Type: INFANT
// `.trim()
//         : ''

//     const finalTotal = passenger.price + (isValidInfant ? infant.price : 0)

//     return (
//         <div className="min-h-screen bg-slate-50 p-4 md:p-10 print:bg-white print:p-0">
//             <style
//                 dangerouslySetInnerHTML={{
//                     __html: `
//                 @media print {
//                     * {
//                         -webkit-print-color-adjust: exact !important;
//                         print-color-adjust: exact !important;
//                     }
//                 }
//             `,
//                 }}
//             />

//             {/* Action Bar */}
//             <div className="mx-auto mb-6 flex max-w-5xl items-center justify-between print:hidden">
//                 <h1 className="text-xl font-semibold text-slate-800">E-Ticket Management</h1>
//                 <div className="flex gap-2">
//                     <button
//                         onClick={() => window.print()}
//                         className="flex items-center gap-2 rounded bg-green-600 px-4 py-2 text-xs font-bold text-white shadow transition-all hover:bg-green-700 active:scale-95"
//                     >
//                         <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             width="16"
//                             height="16"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2.5"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                         >
//                             <polyline points="6 9 6 2 18 2 18 9"></polyline>
//                             <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
//                             <rect x="6" y="14" width="12" height="8"></rect>
//                         </svg>
//                         Print Ticket
//                     </button>
//                 </div>
//             </div>

//             {/* Main Ticket Container */}
//             <div className="mx-auto max-w-5xl border-t-4 border-red-500 bg-white p-6 shadow-xl print:border-none print:shadow-none">
//                 {/* Header */}
//                 <div className="mb-4 flex items-start justify-between border-b border-red-500 pb-4">
//                     <div className="flex flex-col">
//                         <h2 className="text-xl font-black text-slate-800">MaximTrip</h2>
//                         <div className="text-sm text-slate-600">
//                             <p>Email: sales@maximtrip.in | Phone: 9797996250</p>
//                             <p>Alluchi Bagh Sector A, Near Khadi Mill Road SRINAGAR</p>
//                         </div>
//                     </div>
//                     <div className="mb-2">
//                         <img src="/assets/login.jpeg" alt="Maximtrip" className="h-10 w-auto object-contain" />
//                     </div>
//                 </div>

//                 {/* Route Header */}
//                 <div className="mb-4 flex items-center justify-between rounded border-2 border-red-600 bg-gray-100 px-3 py-2">
//                     <div className="flex items-center gap-2">
//                         <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-[10px] text-white">✓</span>
//                         <span className="text-sm font-bold uppercase">
//                             {flight.from.city} to {flight.to.city}
//                         </span>
//                         <span className="text-[15px] font-bold text-green-600">
//                             {new Date(journey.travelDate).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' })}
//                         </span>
//                     </div>
//                     <p className="text-[11px] font-medium text-red-500 italic">*Please verify flight timings & terminal info with the airlines</p>
//                 </div>

//                 {/* Booking & PNR */}
//                 <div className="mb-6 grid grid-cols-2 gap-4 border-b border-red-500 pb-4">
//                     <div className="text-sm leading-relaxed text-slate-500">
//                         <p>Booking Time: {new Date().toLocaleString()}</p>
//                         <p>
//                             Booking Status: <span className="font-bold text-green-600 uppercase">{passenger.status}</span>
//                         </p>
//                         <p>
//                             Booking ID: <span className="font-bold text-black uppercase">{passenger.bookingId}</span>
//                         </p>
//                     </div>
//                     <div className="flex items-center justify-center gap-15 border-l-3 border-red-600 pl-6">
//                         <div className="text-center">
//                             <p className="mb-2 text-sm font-bold text-slate-500 uppercase">Airline</p>
//                             <p className="text-base font-black text-blue-900 italic">{flight.airlineName}</p>
//                         </div>
//                         <div className="text-center">
//                             <p className="mb-1 text-sm font-bold text-slate-500 uppercase">Airline PNR</p>
//                             <p className="rounded border-2 border-slate-800 px-3 text-base font-black tracking-widest">{journey.pnr}</p>
//                         </div>
//                     </div>
//                 </div>

//                 <p className="mb-4 text-center text-[10px] font-medium tracking-wider text-slate-400 uppercase italic">
//                     Thank you for booking with us. This is your E-ticket. We Wish you a pleasant journey.
//                 </p>

//                 {/* Itinerary Details */}
//                 <div className="mb-6">
//                     <h3 className="rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-sm font-bold tracking-wider text-black uppercase">Itinerary Details</h3>
//                     <table className="w-full border-collapse text-center text-[13px]">
//                         <thead>
//                             <tr className="border-b font-bold text-slate-500">
//                                 <th className="p-2">Flight</th>
//                                 <th className="p-2">Fare Class</th>
//                                 <th className="p-2">Type</th>
//                                 <th className="p-2 text-left">Depart</th>
//                                 <th className="p-2 text-left">Arrive</th>
//                                 <th className="p-2 text-left">Agent</th>
//                                 <th className="p-2">Duration</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             <tr className="border-b">
//                                 <td className="p-2 font-bold">
//                                     {flight.airlineCode}-{flight.airlineNumber}
//                                 </td>
//                                 <td className="p-2 font-bold">{flight.fareClass || 'AK'}</td>
//                                 <td className="p-2 font-medium text-red-500 italic">{flight.fareType}</td>
//                                 <td className="p-2 text-left">
//                                     <p className="font-bold">
//                                         {flight.from.city} ({flight.from.code || 'SXR'})
//                                     </p>
//                                     <p className="text-slate-500">
//                                         {new Date(journey.travelDate).toLocaleDateString('en-GB')} {flight.departTime}
//                                     </p>
//                                 </td>
//                                 <td className="p-2 text-left">
//                                     <p className="font-bold">
//                                         {flight.to.city} ({flight.to.code || 'DEL'})
//                                     </p>
//                                     <p className="text-slate-500">
//                                         {new Date(journey.travelDate).toLocaleDateString('en-GB')} {flight.arriveTime}
//                                     </p>
//                                 </td>
//                                 <td className="p-2 text-left">
//                                     <p className="font-bold">{passenger.agentName}</p>
//                                     <p className="text-slate-500">{passenger.companyMobile}</p>
//                                 </td>
//                                 <td className="p-2 font-bold">{flight.duration || '02:05m'}</td>
//                             </tr>
//                         </tbody>
//                     </table>
//                 </div>

//                 {/* Passenger Table with QR codes */}
//                 <div className="mb-6">
//                     <h3 className="rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-sm font-bold tracking-wider text-black uppercase">
//                         Passenger(s) Detail {isValidInfant ? 2 : 1}
//                     </h3>

//                     <table className="w-full border-collapse text-center text-[13px]">
//                         <thead>
//                             <tr className="border-b font-bold text-slate-500 uppercase">
//                                 <th className="p-2">Sr</th>
//                                 <th className="p-2">Name</th>
//                                 <th className="p-2">Sector</th>
//                                 <th className="p-2">PNR, Ticket No.</th>
//                                 <th className="p-2">QR Code</th>
//                                 <th className="p-2">Baggage</th>
//                                 <th className="p-2">Status</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             <tr className="border-b align-middle">
//                                 <td className="p-2">1</td>
//                                 <td className="p-2">
//                                     <p className="text-[14px] font-bold">
//                                         {passenger.title} {passenger.firstName} {passenger.lastName}
//                                     </p>
//                                     <p className="text-[11px] text-slate-400">{passenger.bookingId || 'No contact'}</p>
//                                 </td>
//                                 <td className="p-2 font-medium uppercase">
//                                     {flight.from?.code}-{flight.to?.code}
//                                 </td>
//                                 <td className="p-2">
//                                     <div className="mx-auto w-fit rounded border border-slate-300 px-2 py-0.5 font-bold uppercase">{journey.pnr}</div>
//                                 </td>
//                                 <td className="p-2">
//                                     <div className="mx-auto flex flex-col items-center justify-center">
//                                         <div className="border-slate-300 bg-white p-2">
//                                             <QRCodeCanvas
//                                                 value={qrValue}
//                                                 size={75}
//                                                 level="M"
//                                                 includeMargin={false}
//                                                 bgColor="#FFFFFF"
//                                                 fgColor="#000000"
//                                                 imageSettings={{
//                                                     src: '',
//                                                     height: 24,
//                                                     width: 24,
//                                                     excavate: true,
//                                                 }}
//                                             />
//                                         </div>
//                                         {/* <p className="mt-1 text-[9px] text-slate-400">Scan for details</p> */}
//                                     </div>
//                                 </td>
//                                 <td className="p-2 font-bold text-black">
//                                     {flight.baggageTo}/{flight.baggageFrom}
//                                 </td>
//                                 <td className="p-2 font-bold text-green-600 uppercase italic">{passenger.status}</td>
//                             </tr>

//                             {isValidInfant && (
//                                 <tr className="border-b bg-slate-50 align-middle">
//                                     <td className="p-2">2</td>
//                                     <td className="p-2">
//                                         <p className="text-[14px] font-bold">
//                                             {infant.title} {infant.firstName} {infant.lastName}
//                                         </p>
//                                         <p className="text-[11px] text-slate-400">DOB: {new Date(infant.dob).toLocaleDateString('en-GB')}</p>
//                                     </td>
//                                     <td className="p-2 font-medium uppercase">
//                                         {flight.from?.code}-{flight.to?.code}
//                                     </td>
//                                     <td className="p-2">
//                                         <div className="mx-auto w-fit rounded border border-slate-300 px-2 py-0.5 font-bold uppercase">{journey.pnr}</div>
//                                     </td>
//                                     <td className="p-2"></td>
//                                     <td className="p-2 font-bold text-black">No Seat</td>
//                                     <td className="p-2 font-bold text-blue-600 uppercase italic">INFANT</td>
//                                 </tr>
//                             )}
//                         </tbody>
//                     </table>
//                 </div>

//                 {/* Fare Summary */}
//                 <div className="mb-6">
//                     <h3 className="rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-sm font-bold text-slate-700 uppercase">Fare Summary</h3>
//                     <div className="divide-y text-[13px]">
//                         <div className="flex justify-between p-2">
//                             <span>Passenger Fare</span>
//                             <span className="font-medium">{passenger.price}</span>
//                         </div>
//                         {/* <div className="flex justify-between p-2">
//                             <span>Tax and Additional Charge (+)</span>
//                             <span className="font-medium">{pricing.tax || 0}</span>
//                         </div> */}
//                         {isValidInfant && (
//                             <div className="flex justify-between p-2">
//                                 <span>Infant Fare (+)</span>
//                                 <span className="font-medium">{infant.price}</span>
//                             </div>
//                         )}
//                         {/* <div className="flex justify-between p-2">
//                             <span>Transaction Fee (+)</span>
//                             <span className="font-medium">0</span>
//                         </div> */}
//                         <div className="flex justify-between bg-slate-100 p-2 text-[14px] font-black">
//                             <span>Total Fare</span>
//                             <span>{finalTotal}</span>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Important Information */}
//                 <div className="border-t-2 border-slate-200 pt-4">
//                     <h3 className="mb-2 rounded border-2 border-red-600 bg-gray-100 px-3 py-1 text-sm font-bold text-red-600 uppercase">Important Information</h3>
//                     <ol className="list-decimal pl-5 text-[13px] leading-relaxed text-slate-600">
//                         <li>You must web check-in on the airline website and obtain a boarding pass.</li>
//                         <li>You must download & register on the Aarogya Setu App and carry a valid ID.</li>
//                         <li>It is mandatory to wear a mask and carry other protective gear.</li>
//                         <li>Reach the terminal at least 2 hours prior to departure for domestic flight.</li>
//                         <li>Date & Time is calculated based on the local time of the city/destination.</li>
//                         <li>Use the Airline PNR for all Correspondence directly with the Airline.</li>
//                     </ol>
//                     <p className="mt-4 text-center text-xs font-black text-red-600 uppercase">Ticket is fully {flight.fareType}</p>
//                 </div>
//             </div>
//         </div>
//     )
// }
