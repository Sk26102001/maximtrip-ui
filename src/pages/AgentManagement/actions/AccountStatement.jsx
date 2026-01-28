import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { AxiosInstance } from '@/utils/api'

export default function AccountStatement() {
    const { agentId } = useParams()
    const [a, setA] = useState({})
    const [transactions, setTnx] = useState([])
    const [filtered, setFiltered] = useState([])
    const [filters, setFilters] = useState({ startDate: '', endDate: '', refSearch: '' })
    const [isMobile, setIsMobile] = useState(false)

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768)
        }

        checkMobile()
        window.addEventListener('resize', checkMobile)

        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    useEffect(() => {
        const fetchAgent = async () => {
            try {
                const res = await AxiosInstance.get(`/agents/${agentId}`)
                setA(res?.agent || {})
            } catch (error) {
                console.error(error)
            }
        }

        const getAllTransactions = async () => {
            try {
                const res = await AxiosInstance.get(`/agents/all-transactions/${agentId}`)
                const tnx = res?.transactions || []
                setTnx(tnx)
                setFiltered(tnx)
            } catch (error) {
                console.error(error)
            }
        }

        fetchAgent()
        getAllTransactions()
    }, [agentId])

    const handleFilter = () => {
        const { startDate, endDate, refSearch } = filters

        const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null
        const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null
        const ref = refSearch.trim().toLowerCase()

        const filteredData = transactions.filter((t) => {
            const d = new Date(t.date).getTime()
            const refMatch = ref ? t.ref?.toLowerCase().includes(ref) : true
            const startOk = start ? d >= start : true
            const endOk = end ? d <= end : true
            return refMatch && startOk && endOk
        })

        setFiltered(filteredData)
    }

    const handleReset = () => {
        setFilters({ startDate: '', endDate: '', refSearch: '' })
        setFiltered(transactions)
    }

    return (
        <div className="p-4 md:p-6 lg:p-8">
            <div className="bg-main rounded-t px-3 py-2 font-semibold text-white md:px-4 md:py-2">
                <h1 className="text-sm md:text-base">Agent Name: {a.agentName}</h1>
            </div>

            <div className="mx-auto space-y-3 rounded bg-white p-3 shadow-xl md:space-y-4 md:p-4 lg:p-6">
                {/* Filter Section */}
                <div className="flex flex-col flex-wrap gap-3 rounded border p-3 sm:flex-row md:p-4">
                    <div className="min-w-[200px] flex-1">
                        <label className="text-xs font-semibold">Search by Ref</label>
                        <input
                            type="text"
                            placeholder="e.g. AGNT002"
                            value={filters.refSearch}
                            onChange={(e) => setFilters({ ...filters, refSearch: e.target.value })}
                            className="w-full rounded border px-2 py-1 text-sm"
                        />
                    </div>

                    <div className="min-w-[150px] flex-1">
                        <label className="text-xs font-semibold">Start Date</label>
                        <input
                            type="date"
                            value={filters.startDate}
                            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                            className="w-full rounded border px-2 py-1 text-sm"
                        />
                    </div>

                    <div className="min-w-[150px] flex-1">
                        <label className="text-xs font-semibold">End Date</label>
                        <input
                            type="date"
                            value={filters.endDate}
                            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                            className="w-full rounded border px-2 py-1 text-sm"
                        />
                    </div>

                    <div className="mt-2 flex gap-2 sm:mt-0">
                        <button onClick={handleFilter} className="bg-main flex-1 rounded px-3 py-1 text-sm font-semibold text-white md:px-4">
                            Filter
                        </button>
                        <button onClick={handleReset} className="flex-1 rounded bg-gray-300 px-3 py-1 text-sm font-semibold text-black md:px-4">
                            Reset
                        </button>
                    </div>
                </div>

                {/* Agent Info & Title */}
                <div className="flex flex-col items-start justify-between lg:flex-row lg:items-center">
                    <div className="mb-4 w-full rounded border p-3 md:p-4 lg:mb-0 lg:w-auto">
                        <h2 className="text-sm font-semibold">To</h2>
                        <p className="text-sm font-bold text-red-700 md:text-base">{a.agentName}</p>
                        <p className="text-xs md:text-sm">
                            Company Mobile: {a.companyMobile} <br />
                            Contact: {a.contactMobile}
                        </p>
                        <p className="text-xs md:text-sm">Email: {a.companyEmail}</p>
                    </div>
                    <div className="w-full lg:w-auto lg:text-right">
                        <h2 className="text-main text-center text-xl font-semibold md:text-2xl lg:text-right">Statement of Accounts</h2>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="my-4 overflow-x-auto">
                    {isMobile ? (
                        /* Mobile View - Card Layout */
                        <div className="space-y-3">
                            {filtered?.length === 0 ? (
                                <div className="rounded border bg-gray-50 p-4 text-center">
                                    <p className="text-sm font-medium text-gray-600">No transactions found</p>
                                </div>
                            ) : (
                                filtered?.map((t) => (
                                    <div key={t._id} className="rounded-lg border bg-white p-3 shadow-sm">
                                        <div className="mb-3 grid grid-cols-2 gap-2">
                                            <div>
                                                <p className="text-xs font-semibold text-gray-500">Ref</p>
                                                <p className="text-sm font-medium">{t.ref}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-gray-500">Date</p>
                                                <p className="text-sm">{new Date(t.createdAt).toDateString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-gray-500">Payment Date</p>
                                                <p className="text-sm">{new Date(t.date).toDateString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-gray-500">Balance</p>
                                                <p className="text-sm font-medium">{t.balance}</p>
                                            </div>
                                        </div>

                                        <div className="mb-3">
                                            <p className="text-xs font-semibold text-gray-500">Transaction Detail</p>
                                            {t.transactionDetails ? (
                                                <p className="text-sm break-words">
                                                    {t.transactionDetails.from || '-'}/{t.transactionDetails.to || '-'}/
                                                    {t.transactionDetails.travelDate
                                                        ? new Date(t.transactionDetails.travelDate).toLocaleDateString('en-GB', {
                                                              day: 'numeric',
                                                              month: 'short',
                                                          })
                                                        : '-'}
                                                    /{t.transactionDetails.seat || '-'}/{t.transactionDetails.pnr || '-'}/{t.transactionDetails.passengerName || '-'}
                                                </p>
                                            ) : (
                                                <p className="text-sm text-gray-500">No Transaction</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 border-t pt-3">
                                            <div className="text-center">
                                                <p className="text-xs font-semibold text-gray-500">Debit</p>
                                                <p className={`text-sm font-medium ${t.type === 'debit' ? 'text-red-600' : 'text-gray-400'}`}>
                                                    {t.type === 'debit' ? t.amount : '-'}
                                                </p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xs font-semibold text-gray-500">Credit</p>
                                                <p className={`text-sm font-medium ${t.type === 'credit' ? 'text-green-600' : 'text-gray-400'}`}>
                                                    {t.type === 'credit' ? t.amount : '-'}
                                                </p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-xs font-semibold text-gray-500">Remark</p>
                                                <p className="truncate text-sm" title={t.remark}>
                                                    {t.remark}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    ) : (
                        /* Desktop/Tablet View - Table Layout */
                        <table className="min-w-full border">
                            <thead className="bg-gray-100">
                                <tr className="text-xs font-medium md:text-sm">
                                    <th className="border p-2 text-center">Ref</th>
                                    <th className="border p-2 text-center">Date</th>
                                    <th className="border p-2 text-center">Payment Date</th>
                                    <th className="min-w-[250px] border p-2 text-center">Transaction Detail</th>
                                    <th className="border p-2 text-center">Debit</th>
                                    <th className="border p-2 text-center">Credit</th>
                                    <th className="border p-2 text-center">Balance</th>
                                    <th className="min-w-[120px] border p-2 text-center">Remark</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered?.length === 0 && (
                                    <tr>
                                        <td className="border p-4 text-center" colSpan={8}>
                                            <p className="text-sm font-medium text-gray-600">No transactions found</p>
                                        </td>
                                    </tr>
                                )}
                                {filtered?.map((t) => (
                                    <tr key={t._id} className="text-xs font-medium hover:bg-gray-50 md:text-sm">
                                        <td className="border p-2 text-center">{t.ref}</td>
                                        <td className="border p-2 text-center">{new Date(t.createdAt).toDateString()}</td>
                                        <td className="border p-2 text-center">{new Date(t.date).toDateString()}</td>
                                        <td className="border p-2 text-center break-words">
                                            {t.transactionDetails ? (
                                                <>
                                                    {t.transactionDetails.from || '-'}/{t.transactionDetails.to || '-'}/
                                                    {t.transactionDetails.travelDate
                                                        ? new Date(t.transactionDetails.travelDate).toLocaleDateString('en-GB', {
                                                              day: 'numeric',
                                                              month: 'short',
                                                          })
                                                        : '-'}
                                                    /{t.transactionDetails.seat || '-'}/{t.transactionDetails.pnr || '-'}/{t.transactionDetails.passengerName || '-'}
                                                </>
                                            ) : (
                                                'No Transaction'
                                            )}
                                        </td>
                                        <td className="border p-2 text-center">
                                            <span className={`${t.type === 'debit' ? 'font-bold text-red-600' : 'text-gray-500'}`}>{t.type === 'debit' ? t.amount : '-'}</span>
                                        </td>
                                        <td className="border p-2 text-center">
                                            <span className={`${t.type === 'credit' ? 'font-bold text-green-600' : 'text-gray-500'}`}>{t.type === 'credit' ? t.amount : '-'}</span>
                                        </td>
                                        <td className="border p-2 text-center font-bold">{t.balance}</td>
                                        <td className="max-w-[150px] truncate border p-2 text-center" title={t.remark}>
                                            {t.remark}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Summary Info (Optional - can add if needed) */}
                <div className="border-t pt-2 text-center text-xs text-gray-600 md:text-left">
                    <p>
                        Showing {filtered.length} of {transactions.length} transactions
                    </p>
                </div>
            </div>
        </div>
    )
}

// for responsive

// import { useEffect, useState } from 'react'
// import { useParams } from 'react-router-dom'

// import { AxiosInstance } from '@/utils/api'

// export default function AccountStatement() {
//     const { agentId } = useParams()
//     const [a, setA] = useState({})
//     const [transactions, setTnx] = useState([])
//     const [filtered, setFiltered] = useState([])
//     const [filters, setFilters] = useState({ startDate: '', endDate: '', refSearch: '' })

//     useEffect(() => {
//         const fetchAgent = async () => {
//             try {
//                 const res = await AxiosInstance.get(`/agents/${agentId}`)
//                 // console.log(res?.agent)
//                 setA(res?.agent || {})
//             } catch (error) {
//                 console.error(error)
//             }
//         }

//         const getAllTransactions = async () => {
//             try {
//                 const res = await AxiosInstance.get(`/agents/all-transactions/${agentId}`)
//                 const tnx = res?.transactions || []
//                 console.log(tnx)
//                 setTnx(tnx)
//                 setFiltered(tnx)
//             } catch (error) {
//                 console.error(error)
//             }
//         }

//         fetchAgent()
//         getAllTransactions()
//     }, [agentId])

//     const handleFilter = () => {
//         const { startDate, endDate, refSearch } = filters

//         const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null
//         const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null
//         const ref = refSearch.trim().toLowerCase()

//         const filteredData = transactions.filter((t) => {
//             const d = new Date(t.date).getTime()
//             const refMatch = ref ? t.ref?.toLowerCase().includes(ref) : true
//             const startOk = start ? d >= start : true
//             const endOk = end ? d <= end : true
//             return refMatch && startOk && endOk
//         })

//         setFiltered(filteredData)
//     }

//     const handleReset = () => {
//         setFilters({ startDate: '', endDate: '', refSearch: '' })
//         setFiltered(transactions)
//     }

//     return (
//         <div className="p-8">
//             <div className="bg-main rounded-t px-4 py-2 font-semibold text-white">
//                 <h1>Agent Name: {a.agentName}</h1>
//             </div>

//             <div className="mx-auto space-y-2 rounded bg-white p-4 shadow-xl">
//                 <div className="flex flex-wrap items-end gap-3 rounded border p-3">
//                     <div className="flex flex-col">
//                         <label className="text-xs font-semibold">Search by Ref</label>
//                         <input
//                             type="text"
//                             placeholder="e.g. AGNT002"
//                             value={filters.refSearch}
//                             onChange={(e) => setFilters({ ...filters, refSearch: e.target.value })}
//                             className="rounded border px-2 py-1 text-sm"
//                         />
//                     </div>

//                     <div className="flex flex-col">
//                         <label className="text-xs font-semibold">Start Date</label>
//                         <input
//                             type="date"
//                             value={filters.startDate}
//                             onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
//                             className="rounded border px-2 py-1 text-sm"
//                         />
//                     </div>

//                     <div className="flex flex-col">
//                         <label className="text-xs font-semibold">End Date</label>
//                         <input
//                             type="date"
//                             value={filters.endDate}
//                             onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
//                             className="rounded border px-2 py-1 text-sm"
//                         />
//                     </div>

//                     <button onClick={handleFilter} className="bg-main rounded px-4 py-1 text-sm font-semibold text-white">
//                         Filter
//                     </button>
//                     <button onClick={handleReset} className="rounded bg-gray-300 px-4 py-1 text-sm font-semibold text-black">
//                         Reset
//                     </button>
//                 </div>

//                 <div className="flex items-center justify-between">
//                     <div className="flex w-full justify-between rounded border p-2">
//                         <div>
//                             <h2>To</h2>
//                             <p className="font-bold text-red-700">{a.agentName}</p>
//                             <p>
//                                 Company Mobile: {a.companyMobile} <br /> Contact: {a.contactMobile}
//                             </p>
//                             <p>Email: {a.companyEmail}</p>
//                         </div>
//                         <div>
//                             <h2 className="text-main text-2xl font-semibold">Statement of Accounts</h2>
//                         </div>
//                     </div>
//                 </div>

//                 <div className="my-4">
//                     <table className="table-xs border-base-300 table border">
//                         <thead className="bg-gray-100">
//                             <tr className="text-xs font-medium">
//                                 <th className="border-x border-y border-gray-500 text-center">Ref</th>
//                                 <th className="border-x border-y border-gray-500 text-center">Date</th>
//                                 <th className="border-x border-y border-gray-500 text-center">Payment Date</th>
//                                 <th className="border-x border-y border-gray-500 text-center">Transaction Detail</th>
//                                 <th className="border-x border-y border-gray-500 text-center">Debit</th>
//                                 <th className="border-x border-y border-gray-500 text-center">Credit</th>
//                                 <th className="border-x border-y border-gray-500 text-center">Balance</th>
//                                 <th className="border-x border-y border-gray-500 text-center">Remark</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {filtered?.length === 0 && (
//                                 <tr className="text-xs font-medium">
//                                     <th className="border-x border-y border-gray-500 text-center" colSpan={8}>
//                                         No transactions found
//                                     </th>
//                                 </tr>
//                             )}
//                             {filtered?.map((t, i) => (
//                                 <tr key={t._id} className="text-xs font-medium">
//                                     <td className="border-x border-y border-gray-500 text-center">{t.ref}</td>
//                                     <td className="border-x border-y border-gray-500 text-center">{new Date(t.createdAt).toDateString()}</td>
//                                     <td className="border-x border-y border-gray-500 text-center">{new Date(t.date).toDateString()}</td>

//                                     {/* <td className="border-x border-y border-gray-500 text-center">{t.transactionDetails?.from || '-'}/{t.transactionDetails?.to ||'-'}/{t.transactionDetails?.travelDate
//     ? new Date(t.transactionDetails.travelDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
//     : '-'}/{t.transactionDetails?.seat||'-'}/{t.transactionDetails?.pnr||'-'}/{t.transactionDetails?.passengerName||'-'}</td> */}
//                                     <td className="border-x border-y border-gray-500 text-center">
//                                         {t.transactionDetails ? (
//                                             <>
//                                                 {t.transactionDetails.from || '-'}/{t.transactionDetails.to || '-'}/
//                                                 {t.transactionDetails.travelDate
//                                                     ? new Date(t.transactionDetails.travelDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
//                                                     : '-'}
//                                                 /{t.transactionDetails.seat || '-'}/{t.transactionDetails.pnr || '-'}/{t.transactionDetails.passengerName || '-'}
//                                             </>
//                                         ) : (
//                                             'No Transaction'
//                                         )}
//                                     </td>

//                                     <td className="border-x border-y border-gray-500 text-center">{t.type === 'debit' ? t.amount : '-'}</td>

//                                     <td className="border-x border-y border-gray-500 text-center">{t.type === 'credit' ? t.amount : '-'}</td>
//                                     <td className="border-x border-y border-gray-500 text-center">{t.balance}</td>
//                                     <td className="border-x border-y border-gray-500 text-center">{t.remark}</td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>
//         </div>
//     )
// }
