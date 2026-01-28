import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { AxiosInstance } from '@/utils/api'

export default function Invoice() {
    const [params] = useSearchParams()
    const passengerId = params.get('pid')

    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchInvoiceData = async () => {
            try {
                const res = await AxiosInstance.get(`/tickets/${passengerId}`)
                setData(res.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }

        if (passengerId) fetchInvoiceData()
    }, [passengerId])

    if (loading) {
        return <div className="animate-pulse p-4 text-center text-sm text-gray-500 italic sm:p-6 sm:text-base md:p-10">Generating Invoice...</div>
    }

    if (!data) {
        return <div className="p-4 text-center text-sm font-bold text-red-600 sm:p-6 sm:text-base md:p-10">Invoice not found</div>
    }

    const { passenger, inventory, inventoryDate } = data

    const basePrice = inventory.basePrice || 0
    const infantPrice = inventory.infantPrice || 0
    const igstRate = 18
    const passengerTotal = passenger.price || 0
    let infantTotal = 0

    if (passenger.infant && passenger.infant.title && passenger.infant.firstName && passenger.infant.lastName && passenger.infant.dob && passenger.infant.price) {
        infantTotal = passenger.infant.price
    }

    const igstAmount = ((passengerTotal + infantTotal) * igstRate) / 100
    const totalPrice = passengerTotal + infantTotal + igstAmount

    const getPriceInWords = (price) => {
        const sglDigit = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'],
            dblDigit = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'],
            tensPlace = ['', 'Ten', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'],
            handle_tens = (dgt, ugt) => {
                if (dgt === 0) return sglDigit[ugt]
                else if (dgt === 1) return dblDigit[ugt]
                else return tensPlace[dgt] + (ugt !== 0 ? ' ' + sglDigit[ugt] : '')
            },
            handle_utho = (n) => {
                let res = ''
                if (n >= 10000000) {
                    res += handle_utho(Math.floor(n / 10000000)) + ' Crore '
                    n %= 10000000
                }
                if (n >= 100000) {
                    res += handle_utho(Math.floor(n / 100000)) + ' Lakh '
                    n %= 100000
                }
                if (n >= 1000) {
                    res += handle_utho(Math.floor(n / 1000)) + ' Thousand '
                    n %= 1000
                }
                if (n >= 100) {
                    res += handle_utho(Math.floor(n / 100)) + ' Hundred '
                    n %= 100
                }
                if (n > 0) {
                    res += handle_tens(Math.floor(n / 10), n % 10)
                }
                return res
            }
        return handle_utho(Math.floor(price))
    }

    return (
        <div className="min-h-screen bg-slate-100 p-3 sm:p-4 md:p-6 lg:p-8 xl:p-10 print:bg-white print:p-0">
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                @media print {
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    body { background: white !important; }
                    .no-print { display: none !important; }
                    table, div, td { border-color: #000000 !important; }
                }
                @media (max-width: 640px) {
                    .invoice-responsive-table {
                        display: block;
                        overflow-x: auto;
                        white-space: nowrap;
                        -webkit-overflow-scrolling: touch;
                    }
                    .invoice-summary-container {
                        flex-direction: column;
                        gap: 2rem;
                    }
                }
            `,
                }}
            />

            {/* Action Bar */}
            <div className="no-print mx-auto mb-4 flex max-w-4xl flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-lg font-bold text-gray-700 sm:text-xl">Tax Invoice</h1>
                <button
                    onClick={() => window.print()}
                    className="flex items-center justify-center gap-2 rounded bg-blue-500 px-4 py-2 text-xs font-bold text-white shadow transition-all hover:bg-blue-700 active:scale-95 sm:px-6 sm:text-sm"
                >
                    <span className="xs:inline hidden">Print / Download</span>
                    <span className="xs:hidden">Print</span>
                </button>
            </div>

            {/* Main Invoice Container */}
            <div className="mx-auto max-w-4xl border-[1.5px] border-black bg-white p-4 shadow-2xl sm:p-6 md:p-8 print:shadow-none">
                <p className="mb-4 text-center text-[9px] text-gray-400 uppercase italic sm:mb-6 sm:text-[10px]">*Computer Generated Invoice</p>

                {/* Header */}
                <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
                        <img src="/assets/login.jpeg" alt="logo" className="h-auto w-24 self-start object-contain sm:w-28 md:w-32" />
                        <div className="border-l-0 border-black pl-0 text-xs text-gray-600 sm:border-l sm:pl-4 sm:text-sm md:pl-6">
                            <h2 className="text-sm leading-tight font-black text-black uppercase sm:text-base md:text-lg">MaximTrip Private Limited</h2>
                            <p className="break-words">Alluchi Bagh Sector A, Near Khadi Mill Road</p>
                            <p>SRINAGAR, Jammu and Kashmir, 190001</p>
                            <p className="mt-1 font-bold text-black">GSTIN: 01ABCDE1234F1Z5</p>
                        </div>
                    </div>
                    <div className="self-end text-right sm:self-start">
                        <h1 className="text-2xl font-black tracking-tighter text-black uppercase opacity-10 sm:text-3xl md:text-4xl">INVOICE</h1>
                    </div>
                </div>

                {/* Info Bar */}
                <div className="invoice-responsive-table mb-6 sm:mb-8">
                    <table className="w-full min-w-[600px] border-collapse border border-black text-[10px] sm:text-[11px]">
                        <tbody>
                            <tr>
                                <td className="w-1/2 border border-black p-3 sm:p-4">
                                    <div className="grid grid-cols-2 gap-y-1">
                                        <span className="font-semibold text-gray-500 uppercase">Invoice#</span>
                                        <span className="font-bold break-all text-black">: INV-{passenger.refId}</span>
                                        <span className="font-semibold text-gray-500 uppercase">Date</span>
                                        <span className="font-bold text-black">
                                            : {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </span>
                                    </div>
                                </td>
                                <td className="w-1/2 border border-black p-3 sm:p-4">
                                    <div className="grid grid-cols-2 gap-y-1">
                                        <span className="font-semibold text-gray-500 uppercase">Place Of Supply</span>
                                        <span className="font-bold text-black">: Srinagar (JK)</span>
                                        <span className="font-semibold text-gray-500 uppercase">User Mail</span>
                                        <span className="font-bold break-all text-black">: {passenger.email || 'customer@maximtrip.in'}</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* BILL TO & FLIGHT DETAILS SECTION */}
                <div className="invoice-responsive-table mb-6 sm:mb-8">
                    <table className="w-full min-w-[600px] border-collapse border border-black text-[10px] sm:text-[11px]">
                        <tbody>
                            <tr>
                                <td className="w-1/2 border border-black bg-gray-50 p-3 align-top sm:p-4">
                                    <p className="mb-2 w-fit border-b border-black font-black text-black uppercase">Bill To</p>
                                    <p className="text-xs font-black break-words text-black uppercase sm:text-[13px]">
                                        {passenger.title} {passenger.firstName} {passenger.lastName}
                                    </p>
                                </td>
                                <td className="w-1/2 border border-black p-3 align-top sm:p-4">
                                    <p className="mb-2 w-fit border-b border-black font-black text-black uppercase">Flight Details</p>
                                    <p className="font-bold text-black uppercase">{inventory.seriesId.airlineName}</p>
                                    <p className="font-bold text-gray-600 uppercase">
                                        {inventory.seriesId.from.city} → {inventory.seriesId.to.city}
                                    </p>
                                    <p className="mt-1 font-black text-black">PNR: {inventoryDate.pnr}</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Items Table */}
                <div className="invoice-responsive-table mb-6 sm:mb-8">
                    <table className="w-full min-w-[700px] border-collapse border border-black text-[9px] sm:text-[10px] md:text-[11px]">
                        <thead>
                            <tr className="bg-gray-200 text-black uppercase">
                                <th className="border border-black p-2 text-left sm:p-3">Item Description</th>
                                <th className="w-12 border border-black p-2 text-center sm:w-16 sm:p-3">Qty</th>
                                <th className="border border-black p-2 text-center sm:p-3">Rate</th>
                                <th className="border border-black p-2 text-center sm:p-3">IGST %</th>
                                <th className="border border-black p-2 text-center sm:p-3">IGST Amt</th>
                                <th className="border border-black p-2 text-center sm:p-3">Amount</th>
                            </tr>
                        </thead>

                        <tbody>
                            {inventoryDate.passengers
                                .filter((p) => p._id === passengerId)
                                .map((p, index) => {
                                    const igstPercent = igstRate
                                    const igstAmt = (p.price * igstPercent) / 100
                                    const totalAmt = p.price + igstAmt

                                    const infant = p.infant
                                    let infantTotal = 0
                                    let showInfant = false
                                    if (infant && infant.title && infant.firstName && infant.lastName && infant.dob && infant.price) {
                                        showInfant = true
                                        infantTotal = infant.price
                                    }

                                    return (
                                        <React.Fragment key={index}>
                                            {/* Adult Passenger Row */}
                                            <tr className="align-top font-medium">
                                                <td className="border border-black p-2 sm:p-3">
                                                    <p className="text-xs font-bold text-black uppercase sm:text-sm">
                                                        {p.type} Ticket: {inventory.seriesId.airlineCode}-{inventory.seriesId.airlineNumber}
                                                    </p>
                                                    <p className="font-semibold break-words text-black">
                                                        Passenger: {p.title} {p.firstName} {p.lastName}
                                                    </p>
                                                    <p className="text-gray-500 italic">
                                                        Travel:{' '}
                                                        {new Date(inventoryDate.travelDate).toLocaleDateString('en-GB', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </p>
                                                    <p className="text-gray-400">SAC: 997331</p>
                                                </td>
                                                <td className="border border-black p-2 text-center sm:p-3">1.00</td>
                                                <td className="border border-black p-2 text-center sm:p-3">₹{p.price.toFixed(2)}</td>
                                                <td className="border border-black p-2 text-center sm:p-3">{igstPercent}%</td>
                                                <td className="border border-black p-2 text-center sm:p-3">₹{igstAmt.toFixed(2)}</td>
                                                <td className="border border-black p-2 text-center font-black sm:p-3">₹{totalAmt.toFixed(2)}</td>
                                            </tr>

                                            {/* Infant Row */}
                                            {showInfant && (
                                                <tr className="bg-gray-50 align-top font-medium">
                                                    <td className="border border-black p-2 sm:p-3">
                                                        <p className="text-xs font-bold text-black uppercase sm:text-sm">Infant Ticket</p>
                                                        <p className="font-semibold break-words text-black">
                                                            Passenger: {infant.title} {infant.firstName} {infant.lastName}
                                                        </p>
                                                        <p className="text-gray-500 italic">
                                                            DOB:{' '}
                                                            {new Date(infant.dob).toLocaleDateString('en-GB', {
                                                                day: '2-digit',
                                                                month: 'short',
                                                                year: 'numeric',
                                                            })}
                                                        </p>
                                                        <p className="text-gray-400">SAC: 997331</p>
                                                    </td>
                                                    <td className="border border-black p-2 text-center sm:p-3">1.00</td>
                                                    <td className="border border-black p-2 text-center sm:p-3">₹{infant.price.toFixed(2)}</td>
                                                    <td className="border border-black p-2 text-center sm:p-3">{igstPercent}%</td>
                                                    <td className="border border-black p-2 text-center sm:p-3">₹{((infant.price * igstPercent) / 100).toFixed(2)}</td>
                                                    <td className="border border-black p-2 text-center font-black sm:p-3">
                                                        ₹{(infant.price + (infant.price * igstPercent) / 100).toFixed(2)}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    )
                                })}
                        </tbody>
                    </table>
                </div>

                {/* Summary Section */}
                <div className="invoice-summary-container flex flex-col gap-6 sm:items-start sm:justify-between sm:gap-8 md:flex-row md:gap-10">
                    <div className="flex-1 text-[10px] sm:text-[11px]">
                        <div className="mb-4 sm:mb-6">
                            <p className="mb-1 text-[9px] font-medium text-gray-500 uppercase italic sm:text-[10px]">Total In Words</p>
                            <p className="border-b border-black pb-1 leading-tight font-black break-words text-black uppercase">Rupees {getPriceInWords(totalPrice)} Only</p>
                        </div>
                        <div className="rounded border border-black bg-gray-50 p-2 sm:p-3">
                            <p className="text-[9px] font-black text-gray-700 uppercase sm:text-[10px]">For GST Queries</p>
                            <p className="text-xs font-bold break-all text-blue-600 sm:text-[12px]">Contact: +91 9797996250</p>
                        </div>
                    </div>

                    {/* Totals Table */}
                    <div className="w-full sm:w-72">
                        <table className="w-full border-collapse border border-black text-[11px] sm:text-[12px]">
                            <tbody>
                                <tr>
                                    <td className="border-b border-gray-100 p-1.5 text-gray-600 sm:p-2">Sub Total</td>
                                    <td className="border-b border-gray-100 p-1.5 text-right font-bold sm:p-2">{basePrice.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td className="border-b border-gray-100 p-1.5 sm:p-2">
                                        <span className="text-gray-600">IGST</span>
                                        <span className="block text-[8px] text-gray-400 sm:text-[9px]">Integrated Tax ({igstRate}%)</span>
                                    </td>
                                    <td className="border-b border-gray-100 p-1.5 text-right font-bold sm:p-2">{igstAmount.toFixed(2)}</td>
                                </tr>
                                {infantPrice > 0 && (
                                    <tr>
                                        <td className="border-b border-gray-100 p-1.5 text-gray-600 sm:p-2">Infant Fees</td>
                                        <td className="border-b border-gray-100 p-1.5 text-right font-bold sm:p-2">{infantPrice.toFixed(2)}</td>
                                    </tr>
                                )}
                                <tr className="bg-gray-200">
                                    <td className="border-t border-black p-1.5 font-black uppercase sm:p-2">Total</td>
                                    <td className="border-t border-black p-1.5 text-right font-black sm:p-2">₹{totalPrice.toFixed(2)}</td>
                                </tr>
                                <tr>
                                    <td className="p-1.5 font-bold text-red-600 italic sm:p-2">Amount Paid</td>
                                    <td className="p-1.5 text-right font-bold text-red-600 sm:p-2">(-) {totalPrice.toFixed(2)}</td>
                                </tr>
                                <tr className="bg-gray-200 text-black">
                                    <td className="p-1.5 font-black uppercase sm:p-2">Balance Due</td>
                                    <td className="p-1.5 text-right font-black sm:p-2">₹0.00</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Signature */}
                <div className="mt-8 flex flex-col gap-6 border-t border-black pt-6 sm:mt-10 sm:flex-row sm:items-end sm:justify-between sm:pt-8 md:mt-12">
                    <div className="flex h-16 w-16 items-center justify-center self-start border border-black bg-gray-50 sm:h-18 sm:w-18 md:h-20 md:w-20">
                        <span className="text-[9px] text-gray-400 sm:text-[10px]">QR CODE</span>
                    </div>
                    <div className="text-center">
                        <p className="mb-1 text-[9px] font-black text-black uppercase sm:text-[10px]">For MaximTrip Private Limited</p>
                        <div className="flex h-8 items-center justify-center sm:h-10">
                            <span className="font-serif text-lg text-red-600 italic sm:text-xl">MaximTrip</span>
                        </div>
                        <p className="border-t border-black pt-1 text-[9px] font-bold text-black uppercase sm:text-[10px]">Authorized Signatory</p>
                    </div>
                </div>
            </div>

            <div className="mt-6 px-2 text-center text-[10px] font-black tracking-[0.1em] break-words text-gray-400 uppercase sm:mt-8 sm:text-[11px] sm:tracking-[0.2em]">
                Bank: HDFC BANK | A/C: 502000XXXXXXX | IFSC: HDFC000XXXX
            </div>
        </div>
    )
}

// for responsive

// import React, { useEffect, useState } from 'react'
// import { useSearchParams } from 'react-router-dom'

// import { AxiosInstance } from '@/utils/api'

// export default function Invoice() {
//     const [params] = useSearchParams()
//     const passengerId = params.get('pid')

//     const [data, setData] = useState(null)
//     const [loading, setLoading] = useState(true)

//     useEffect(() => {
//         const fetchInvoiceData = async () => {
//             try {
//                 const res = await AxiosInstance.get(`/tickets/${passengerId}`)
//                 setData(res.data)
//             } catch (err) {
//                 console.error(err)
//             } finally {
//                 setLoading(false)
//             }
//         }

//         if (passengerId) fetchInvoiceData()
//     }, [passengerId])

//     if (loading) {
//         return <div className="animate-pulse p-10 text-center text-gray-500 italic">Generating Invoice...</div>
//     }

//     if (!data) {
//         return <div className="p-10 text-center font-bold text-red-600">Invoice not found</div>
//     }

//     const { passenger, inventory, inventoryDate } = data

//     const basePrice = inventory.basePrice || 0
//     const infantPrice = inventory.infantPrice || 0
//     const igstRate = 18
//     // const igstAmount = inventory.tax || (basePrice * igstRate) / 100
//     // const totalPrice = inventory.totalPrice || basePrice + igstAmount + infantPrice
//     const passengerTotal = passenger.price || 0
//     let infantTotal = 0

//     if (passenger.infant && passenger.infant.title && passenger.infant.firstName && passenger.infant.lastName && passenger.infant.dob && passenger.infant.price) {
//         infantTotal = passenger.infant.price
//     }

//     const igstAmount = ((passengerTotal + infantTotal) * igstRate) / 100
//     const totalPrice = passengerTotal + infantTotal + igstAmount

//     const getPriceInWords = (price) => {
//         const sglDigit = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'],
//             dblDigit = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'],
//             tensPlace = ['', 'Ten', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'],
//             handle_tens = (dgt, ugt) => {
//                 if (dgt === 0) return sglDigit[ugt]
//                 else if (dgt === 1) return dblDigit[ugt]
//                 else return tensPlace[dgt] + (ugt !== 0 ? ' ' + sglDigit[ugt] : '')
//             },
//             handle_utho = (n) => {
//                 let res = ''
//                 if (n >= 10000000) {
//                     res += handle_utho(Math.floor(n / 10000000)) + ' Crore '
//                     n %= 10000000
//                 }
//                 if (n >= 100000) {
//                     res += handle_utho(Math.floor(n / 100000)) + ' Lakh '
//                     n %= 100000
//                 }
//                 if (n >= 1000) {
//                     res += handle_utho(Math.floor(n / 1000)) + ' Thousand '
//                     n %= 1000
//                 }
//                 if (n >= 100) {
//                     res += handle_utho(Math.floor(n / 100)) + ' Hundred '
//                     n %= 100
//                 }
//                 if (n > 0) {
//                     res += handle_tens(Math.floor(n / 10), n % 10)
//                 }
//                 return res
//             }
//         return handle_utho(Math.floor(price))
//     }

//     return (
//         <div className="min-h-screen bg-slate-100 p-4 md:p-10 print:bg-white print:p-0">
//             <style
//                 dangerouslySetInnerHTML={{
//                     __html: `
//                 @media print {
//                     * {
//                         -webkit-print-color-adjust: exact !important;
//                         print-color-adjust: exact !important;
//                     }
//                     body { background: white !important; }
//                     .no-print { display: none !important; }
//                     table, div, td { border-color: #000000 !important; }
//                 }
//             `,
//                 }}
//             />

//             {/* Action Bar */}
//             <div className="no-print mx-auto mb-6 flex max-w-4xl items-center justify-between">
//                 <h1 className="text-xl font-bold text-gray-700">Tax Invoice</h1>
//                 <button
//                     onClick={() => window.print()}
//                     className="flex items-center gap-2 rounded bg-blue-500 px-6 py-2 text-sm font-bold text-white shadow transition-all hover:bg-blue-700 active:scale-95"
//                 >
//                     Print / Download
//                 </button>
//             </div>

//             {/* Main Invoice Container */}
//             <div className="mx-auto max-w-4xl border-[1.5px] border-black bg-white p-8 shadow-2xl print:shadow-none">
//                 <p className="mb-6 text-center text-[10px] text-gray-400 uppercase italic">*Computer Generated Invoice</p>

//                 {/* Header */}
//                 <div className="mb-8 flex items-start justify-between">
//                     <div className="flex gap-6">
//                         <img src="/assets/login.jpeg" alt="logo" className="h-auto w-32 object-contain" />
//                         <div className="border-l border-black pl-6 text-sm text-gray-600">
//                             <h2 className="text-lg leading-tight font-black text-black uppercase">MaximTrip Private Limited</h2>
//                             <p>Alluchi Bagh Sector A, Near Khadi Mill Road</p>
//                             <p>SRINAGAR, Jammu and Kashmir, 190001</p>
//                             <p className="mt-1 font-bold text-black">GSTIN: 01ABCDE1234F1Z5</p>
//                         </div>
//                     </div>
//                     <div className="text-right">
//                         <h1 className="text-4xl font-black tracking-tighter text-black uppercase opacity-10">INVOICE</h1>
//                     </div>
//                 </div>

//                 {/* Info Bar */}
//                 <table className="mb-8 w-full border-collapse border border-black text-[11px]">
//                     <tbody>
//                         <tr>
//                             <td className="w-1/2 border border-black p-4">
//                                 <div className="grid grid-cols-2 gap-y-1">
//                                     <span className="font-semibold text-gray-500 uppercase">Invoice#</span>
//                                     <span className="font-bold text-black">: INV-{passenger.refId}</span>
//                                     <span className="font-semibold text-gray-500 uppercase">Date</span>
//                                     <span className="font-bold text-black">: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
//                                 </div>
//                             </td>
//                             <td className="w-1/2 border border-black p-4">
//                                 <div className="grid grid-cols-2 gap-y-1">
//                                     <span className="font-semibold text-gray-500 uppercase">Place Of Supply</span>
//                                     <span className="font-bold text-black">: Srinagar (JK)</span>
//                                     <span className="font-semibold text-gray-500 uppercase">User Mail</span>
//                                     <span className="font-bold text-black">: {passenger.email || 'customer@maximtrip.in'}</span>
//                                 </div>
//                             </td>
//                         </tr>
//                     </tbody>
//                 </table>

//                 {/* BILL TO & FLIGHT DETAILS SECTION */}
//                 <table className="mb-8 w-full border-collapse border border-black text-[11px]">
//                     <tbody>
//                         <tr>
//                             <td className="w-1/2 border border-black bg-gray-50 p-4 align-top">
//                                 <p className="mb-2 w-fit border-b border-black font-black text-black uppercase">Bill To</p>
//                                 <p className="text-[13px] font-black text-black uppercase">
//                                     {passenger.title} {passenger.firstName} {passenger.lastName}
//                                 </p>
//                                 {/* <p className="mt-1 font-bold text-gray-600">Contact: {passenger.phone || 'N/A'}</p> */}
//                             </td>
//                             <td className="w-1/2 border border-black p-4 align-top">
//                                 <p className="mb-2 w-fit border-b border-black font-black text-black uppercase">Flight Details</p>
//                                 <p className="font-bold text-black uppercase">{inventory.seriesId.airlineName}</p>
//                                 <p className="font-bold text-gray-600 uppercase">
//                                     {inventory.seriesId.from.city} → {inventory.seriesId.to.city}
//                                 </p>
//                                 <p className="mt-1 font-black text-black">PNR: {inventoryDate.pnr}</p>
//                             </td>
//                         </tr>
//                     </tbody>
//                 </table>

//                 {/* Items Table */}
//                 <table className="mb-8 w-full border-collapse border border-black text-[11px]">
//                     <thead>
//                         <tr className="bg-gray-200 text-black uppercase">
//                             <th className="border border-black p-3 text-left">Item Description</th>
//                             <th className="w-16 border border-black p-3 text-center">Qty</th>
//                             <th className="border border-black p-3 text-center">Rate</th>
//                             <th className="border border-black p-3 text-center">IGST %</th>
//                             <th className="border border-black p-3 text-center">IGST Amt</th>
//                             <th className="border border-black p-3 text-center">Amount</th>
//                         </tr>
//                     </thead>

//                     {/* CHANGED: We now filter the passengers to only show the one matching passengerId */}
//                     <tbody>
//                         {/* Show main passenger */}
//                         {inventoryDate.passengers
//                             .filter((p) => p._id === passengerId)
//                             .map((p, index) => {
//                                 const igstPercent = igstRate
//                                 const igstAmt = (p.price * igstPercent) / 100
//                                 const totalAmt = p.price + igstAmt

//                                 // Infant logic: only if all fields are present
//                                 const infant = p.infant
//                                 let infantTotal = 0
//                                 let showInfant = false
//                                 if (infant && infant.title && infant.firstName && infant.lastName && infant.dob && infant.price) {
//                                     showInfant = true
//                                     infantTotal = infant.price
//                                 }

//                                 return (
//                                     <React.Fragment key={index}>
//                                         {/* Adult Passenger Row */}
//                                         <tr className="align-top font-medium">
//                                             <td className="border border-black p-3">
//                                                 <p className="font-bold text-black uppercase">
//                                                     {p.type} Ticket: {inventory.seriesId.airlineCode}-{inventory.seriesId.airlineNumber}
//                                                 </p>
//                                                 <p className="font-semibold text-black">
//                                                     Passenger: {p.title} {p.firstName} {p.lastName}
//                                                 </p>
//                                                 <p className="text-gray-500 italic">
//                                                     Travel:{' '}
//                                                     {new Date(inventoryDate.travelDate).toLocaleDateString('en-GB', {
//                                                         day: '2-digit',
//                                                         month: 'short',
//                                                         year: 'numeric',
//                                                     })}
//                                                 </p>
//                                                 <p className="text-gray-400">SAC: 997331</p>
//                                             </td>
//                                             <td className="border border-black p-3 text-center">1.00</td>
//                                             <td className="border border-black p-3 text-center">₹{p.price.toFixed(2)}</td>
//                                             <td className="border border-black p-3 text-center">{igstPercent}%</td>
//                                             <td className="border border-black p-3 text-center">₹{igstAmt.toFixed(2)}</td>
//                                             <td className="border border-black p-3 text-center font-black">₹{totalAmt.toFixed(2)}</td>
//                                         </tr>

//                                         {/* Infant Row */}
//                                         {showInfant && (
//                                             <tr className="bg-gray-50 align-top font-medium">
//                                                 <td className="border border-black p-3">
//                                                     <p className="font-bold text-black uppercase">Infant Ticket</p>
//                                                     <p className="font-semibold text-black">
//                                                         Passenger: {infant.title} {infant.firstName} {infant.lastName}
//                                                     </p>
//                                                     <p className="text-gray-500 italic">
//                                                         DOB:{' '}
//                                                         {new Date(infant.dob).toLocaleDateString('en-GB', {
//                                                             day: '2-digit',
//                                                             month: 'short',
//                                                             year: 'numeric',
//                                                         })}
//                                                     </p>
//                                                     <p className="text-gray-400">SAC: 997331</p>
//                                                 </td>
//                                                 <td className="border border-black p-3 text-center">1.00</td>
//                                                 <td className="border border-black p-3 text-center">₹{infant.price.toFixed(2)}</td>
//                                                 <td className="border border-black p-3 text-center">{igstPercent}%</td>
//                                                 <td className="border border-black p-3 text-center">₹{((infant.price * igstPercent) / 100).toFixed(2)}</td>
//                                                 <td className="border border-black p-3 text-center font-black">
//                                                     ₹{(infant.price + (infant.price * igstPercent) / 100).toFixed(2)}
//                                                 </td>
//                                             </tr>
//                                         )}
//                                     </React.Fragment>
//                                 )
//                             })}
//                     </tbody>
//                 </table>

//                 {/* Summary Section */}
//                 <div className="flex items-start justify-between gap-10">
//                     <div className="flex-1 text-[11px]">
//                         <div className="mb-6">
//                             <p className="mb-1 text-[10px] font-medium text-gray-500 uppercase italic">Total In Words</p>
//                             <p className="border-b border-black pb-1 leading-tight font-black text-black uppercase">Rupees {getPriceInWords(totalPrice)} Only</p>
//                         </div>
//                         <div className="rounded border border-black bg-gray-50 p-3">
//                             <p className="text-[10px] font-black text-gray-700 uppercase">For GST Queries</p>
//                             <p className="text-[12px] font-bold text-blue-600">Contact: +91 9797996250</p>
//                         </div>
//                     </div>

//                     {/* Totals Table */}
//                     <table className="w-72 border-collapse border border-black text-[12px]">
//                         <tbody>
//                             <tr>
//                                 <td className="border-b border-gray-100 p-2 text-gray-600">Sub Total</td>
//                                 <td className="border-b border-gray-100 p-2 text-right font-bold">{basePrice.toFixed(2)}</td>
//                             </tr>
//                             <tr>
//                                 <td className="border-b border-gray-100 p-2">
//                                     <span className="text-gray-600">IGST</span>
//                                     <span className="block text-[9px] text-gray-400">Integrated Tax ({igstRate}%)</span>
//                                 </td>
//                                 <td className="border-b border-gray-100 p-2 text-right font-bold">{igstAmount.toFixed(2)}</td>
//                             </tr>
//                             {infantPrice > 0 && (
//                                 <tr>
//                                     <td className="border-b border-gray-100 p-2 text-gray-600">Infant Fees</td>
//                                     <td className="border-b border-gray-100 p-2 text-right font-bold">{infantPrice.toFixed(2)}</td>
//                                 </tr>
//                             )}
//                             <tr className="bg-gray-200">
//                                 <td className="border-t border-black p-2 font-black uppercase">Total</td>
//                                 <td className="border-t border-black p-2 text-right font-black">₹{totalPrice.toFixed(2)}</td>
//                             </tr>
//                             <tr>
//                                 <td className="p-2 font-bold text-red-600 italic">Amount Paid</td>
//                                 <td className="p-2 text-right font-bold text-red-600">(-) {totalPrice.toFixed(2)}</td>
//                             </tr>
//                             <tr className="bg-gray-200 text-black">
//                                 <td className="p-2 font-black uppercase">Balance Due</td>
//                                 <td className="p-2 text-right font-black">₹0.00</td>
//                             </tr>
//                         </tbody>
//                     </table>
//                 </div>

//                 {/* Signature */}
//                 <div className="mt-12 flex items-end justify-between border-t border-black pt-8">
//                     <div className="flex h-20 w-20 items-center justify-center border border-black bg-gray-50">
//                         <span className="text-[10px] text-gray-400">QR CODE</span>
//                     </div>
//                     <div className="text-center">
//                         <p className="mb-1 text-[10px] font-black text-black uppercase">For MaximTrip Private Limited</p>
//                         <div className="flex h-10 items-center justify-center">
//                             <span className="font-serif text-xl text-red-600 italic">MaximTrip</span>
//                         </div>
//                         <p className="border-t border-black pt-1 text-[10px] font-bold text-black uppercase">Authorized Signatory</p>
//                     </div>
//                 </div>
//             </div>

//             <div className="mt-8 text-center text-[11px] font-black tracking-[0.2em] text-gray-400 uppercase">Bank: HDFC BANK | A/C: 502000XXXXXXX | IFSC: HDFC000XXXX</div>
//         </div>
//     )
// }
