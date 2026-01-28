import { useEffect, useState } from 'react'
import { Calendar, CreditCard, DollarSign, FileText, Filter, Receipt, RefreshCw, Search, TrendingUp } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { AxiosInstance } from '@/utils/api'

const PaymentReceiptsPage = () => {
    const { agentId } = useParams()
    const [agent, setAgent] = useState({})
    const [receipts, setReceipts] = useState([])
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        refSearch: '',
        paymentMode: '',
    })
    const [showFilters, setShowFilters] = useState(false)

    useEffect(() => {
        const fetchAgent = async () => {
            try {
                const res = await AxiosInstance.get(`/agents/${agentId}`)
                setAgent(res?.agent || {})
            } catch (error) {
                console.error('Error fetching agent:', error)
            }
        }

        const fetchReceipts = async () => {
            try {
                setLoading(true)
                const res = await AxiosInstance.get(`/agents/all-transactions/${agentId}`)
                console.log('API Response:', res?.transactions)

                // Filter only credit transactions (payments) for receipts
                const creditTransactions = (res?.transactions || []).filter((txn) => txn.type === 'credit')
                setReceipts(creditTransactions)
            } catch (error) {
                console.error('Error fetching receipts:', error)
                toast.error('Failed to fetch payment receipts')
            } finally {
                setLoading(false)
            }
        }

        fetchAgent()
        fetchReceipts()
    }, [agentId])

    const handleFilter = () => {
        const { startDate, endDate, refSearch, paymentMode } = filters

        let filteredData = receipts

        // Filter by reference number
        if (refSearch.trim()) {
            const searchTerm = refSearch.trim().toLowerCase()
            filteredData = filteredData.filter((receipt) => receipt.ref?.toLowerCase().includes(searchTerm) || receipt.remark?.toLowerCase().includes(searchTerm))
        }

        // Filter by payment mode
        if (paymentMode) {
            filteredData = filteredData.filter((receipt) => receipt.paymentMode?.toLowerCase().includes(paymentMode.toLowerCase()))
        }

        // Filter by date range
        if (startDate) {
            const start = new Date(startDate).setHours(0, 0, 0, 0)
            filteredData = filteredData.filter((receipt) => new Date(receipt.date).getTime() >= start)
        }

        if (endDate) {
            const end = new Date(endDate).setHours(23, 59, 59, 999)
            filteredData = filteredData.filter((receipt) => new Date(receipt.date).getTime() <= end)
        }

        return filteredData
    }

    const handleReset = () => {
        setFilters({
            startDate: '',
            endDate: '',
            refSearch: '',
            paymentMode: '',
        })
    }

    const filteredReceipts = handleFilter()

    const formatCurrency = (amount) => {
        if (!amount) return '₹0'
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount)
    }

    const formatDate = (dateString) => {
        if (!dateString) return '-'
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
    }

    const formatDateShort = (dateString) => {
        if (!dateString) return '-'
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
        })
    }

    const formatPaymentMode = (mode) => {
        if (!mode) return '-'
        // Convert snake_case to Title Case
        return mode
            .split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
    }

    const getPaymentModes = () => {
        const modes = new Set()
        receipts.forEach((receipt) => {
            if (receipt.paymentMode) {
                modes.add(receipt.paymentMode)
            }
        })
        return Array.from(modes)
    }

    // Calculate summary statistics
    const totalAmount = receipts.reduce((sum, receipt) => sum + (receipt.amount || 0), 0)
    const averageAmount = receipts.length > 0 ? totalAmount / receipts.length : 0

    return (
        <div className="min-h-screen bg-gray-50 p-3 md:p-6">
            {/* Header Section */}
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-800 md:text-2xl">Payment Receipt(s)</h1>
                    <div className="mt-1">
                        <span className="text-sm font-semibold text-gray-700 md:text-lg">
                            {agent.agentName} [ID: {agent.agentCode || agentId}]
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-between md:block">
                    <div className="text-right">
                        <span className={`text-sm font-bold md:text-lg ${agent.outstanding < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            Balance: {formatCurrency(agent.outstanding || 0)}
                        </span>
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="ml-2 flex items-center gap-1 rounded-lg bg-gray-600 px-3 py-2 text-xs font-semibold text-white hover:bg-gray-700 md:hidden"
                    >
                        <Filter size={14} />
                        <span>Filter</span>
                    </button>
                </div>
            </div>

            {/* Mobile Filter Toggle Button - Desktop filters shown directly */}
            <div className={`mb-4 ${showFilters ? 'block' : 'hidden'} md:block`}>
                <div className="rounded-lg border border-gray-300 bg-gradient-to-r from-gray-50 to-gray-100 px-3 py-3 shadow-sm md:px-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
                        {/* Search */}
                        <div className="flex-1">
                            <label className="mb-1 block text-xs font-semibold text-gray-700 md:mb-0.5">Search Ref / Remark</label>
                            <div className="relative">
                                <Search className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={filters.refSearch}
                                    onChange={(e) => setFilters({ ...filters, refSearch: e.target.value })}
                                    className="w-full rounded-md border border-gray-300 py-2 pr-2 pl-8 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
                                />
                            </div>
                        </div>

                        {/* Payment Mode */}
                        <div className="w-full md:w-auto">
                            <label className="mb-1 block text-xs font-semibold text-gray-700 md:mb-0.5">Payment Mode</label>
                            <div className="relative">
                                <CreditCard className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <select
                                    value={filters.paymentMode}
                                    onChange={(e) => setFilters({ ...filters, paymentMode: e.target.value })}
                                    className="w-full rounded-md border border-gray-300 py-2 pr-2 pl-8 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
                                >
                                    <option value="">All Modes</option>
                                    {getPaymentModes().map((mode) => (
                                        <option key={mode} value={mode}>
                                            {formatPaymentMode(mode)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-2 gap-2 md:flex md:gap-4">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700 md:mb-0.5">From</label>
                                <div className="relative">
                                    <Calendar className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="date"
                                        value={filters.startDate}
                                        onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-2 pr-2 pl-8 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-gray-700 md:mb-0.5">To</label>
                                <div className="relative">
                                    <Calendar className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="date"
                                        value={filters.endDate}
                                        onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-2 pr-2 pl-8 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Clear Button */}
                        <div className="self-end">
                            <button
                                onClick={handleReset}
                                className="flex w-full items-center justify-center gap-1 rounded-md bg-gray-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-gray-700 md:px-4 md:py-1.5"
                            >
                                <RefreshCw size={14} />
                                <span>Clear</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Stats Cards - Mobile View */}
            <div className="mb-4 grid grid-cols-2 gap-3 md:hidden">
                <div className="rounded-lg bg-gray-100 p-3">
                    <div className="flex items-center gap-2">
                        <Receipt size={16} className="text-gray-600" />
                        <div className="text-xs font-medium text-gray-700">Receipts</div>
                    </div>
                    <div className="mt-1 text-lg font-bold text-gray-900">{receipts.length}</div>
                </div>

                <div className="rounded-lg bg-green-50 p-3">
                    <div className="flex items-center gap-2">
                        <DollarSign size={16} className="text-green-600" />
                        <div className="text-xs font-medium text-green-700">Total</div>
                    </div>
                    <div className="mt-1 text-lg font-bold text-green-900">{formatCurrency(totalAmount)}</div>
                </div>

                <div className="rounded-lg bg-blue-50 p-3">
                    <div className="flex items-center gap-2">
                        <TrendingUp size={16} className="text-blue-600" />
                        <div className="text-xs font-medium text-blue-700">Average</div>
                    </div>
                    <div className="mt-1 text-lg font-bold text-blue-900">{formatCurrency(averageAmount)}</div>
                </div>

                <div className="rounded-lg bg-amber-50 p-3">
                    <div className="flex items-center gap-2">
                        <CreditCard size={16} className="text-amber-600" />
                        <div className="text-xs font-medium text-amber-700">Balance</div>
                    </div>
                    <div className="mt-1 text-lg font-bold text-amber-900">{formatCurrency(agent.outstanding || 0)}</div>
                </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden overflow-hidden rounded-lg bg-white shadow md:block">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Receipt #</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Payment Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Payment Mode</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Transaction Details</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Balance</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center">
                                        <div className="flex justify-center">
                                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-transparent"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredReceipts.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                        No payment receipts found
                                    </td>
                                </tr>
                            ) : (
                                filteredReceipts.map((receipt) => (
                                    <tr key={receipt._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">{receipt.ref || '-'}</td>
                                        <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{formatDate(receipt.date)}</td>
                                        <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{formatPaymentMode(receipt.paymentMode)}</td>
                                        <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-green-600">{formatCurrency(receipt.amount || 0)}</td>
                                        <td className="px-6 py-4 text-sm text-gray-800">
                                            {receipt.transactionDetails ? (
                                                <div className="text-xs">
                                                    {[
                                                        receipt.transactionDetails.from,
                                                        receipt.transactionDetails.to,
                                                        receipt.transactionDetails.travelDate
                                                            ? new Date(receipt.transactionDetails.travelDate).toLocaleDateString('en-GB', {
                                                                  day: 'numeric',
                                                                  month: 'short',
                                                              })
                                                            : null,
                                                        receipt.transactionDetails.seat ? `${receipt.transactionDetails.seat} Seat` : null,
                                                        receipt.transactionDetails.pnr ? `PNR: ${receipt.transactionDetails.pnr}` : null,
                                                        receipt.transactionDetails.passengerName,
                                                    ]
                                                        .filter(Boolean)
                                                        .join('/') || 'No transaction details'}
                                                </div>
                                            ) : (
                                                'No transaction details'
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-900">{formatCurrency(receipt.balance || 0)}</td>
                                        <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{receipt.remark || '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden">
                {loading ? (
                    <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="animate-pulse rounded-lg border bg-white p-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <div className="h-4 w-20 rounded bg-gray-200"></div>
                                        <div className="h-4 w-16 rounded bg-gray-200"></div>
                                    </div>
                                    <div className="h-4 w-28 rounded bg-gray-200"></div>
                                    <div className="h-4 w-32 rounded bg-gray-200"></div>
                                    <div className="h-4 w-24 rounded bg-gray-200"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredReceipts.length === 0 ? (
                    <div className="rounded-lg border border-gray-300 bg-white p-6 text-center">
                        <p className="text-gray-500">No payment receipts found</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filteredReceipts.map((receipt) => (
                            <div key={receipt._id} className="rounded-lg border bg-white p-4 shadow-sm">
                                <div className="space-y-3">
                                    {/* Header */}
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="text-xs font-semibold text-gray-700">Receipt #</div>
                                            <div className="text-sm font-medium text-gray-900">{receipt.ref || '-'}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs font-semibold text-gray-700">Date</div>
                                            <div className="text-sm text-gray-800">{formatDateShort(receipt.date)}</div>
                                        </div>
                                    </div>

                                    {/* Payment Mode and Amount */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Payment Mode</div>
                                            <div className="text-sm text-gray-800">{formatPaymentMode(receipt.paymentMode)}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Amount</div>
                                            <div className="text-sm font-semibold text-green-600">{formatCurrency(receipt.amount || 0)}</div>
                                        </div>
                                    </div>

                                    {/* Balance */}
                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Balance</div>
                                        <div className="text-sm font-semibold text-gray-900">{formatCurrency(receipt.balance || 0)}</div>
                                    </div>

                                    {/* Transaction Details */}
                                    {receipt.transactionDetails && (
                                        <div className="rounded bg-gray-50 p-3">
                                            <div className="mb-1 flex items-center gap-2">
                                                <FileText size={14} className="text-gray-500" />
                                                <div className="text-xs font-medium text-gray-500">Transaction Details</div>
                                            </div>
                                            <div className="text-xs text-gray-700">
                                                {[
                                                    receipt.transactionDetails.from,
                                                    receipt.transactionDetails.to,
                                                    receipt.transactionDetails.travelDate
                                                        ? new Date(receipt.transactionDetails.travelDate).toLocaleDateString('en-GB', {
                                                              day: 'numeric',
                                                              month: 'short',
                                                          })
                                                        : null,
                                                    receipt.transactionDetails.seat ? `${receipt.transactionDetails.seat} Seat` : null,
                                                    receipt.transactionDetails.pnr ? `PNR: ${receipt.transactionDetails.pnr}` : null,
                                                    receipt.transactionDetails.passengerName,
                                                ]
                                                    .filter(Boolean)
                                                    .join('/') || 'No transaction details'}
                                            </div>
                                        </div>
                                    )}

                                    {/* Remarks */}
                                    {receipt.remark && (
                                        <div className="rounded bg-blue-50 p-2">
                                            <div className="text-xs font-medium text-gray-500">Remarks</div>
                                            <div className="text-sm text-gray-700">{receipt.remark}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Summary Section - Desktop */}
            <div className="mt-6 hidden rounded-lg border border-gray-300 bg-white p-4 shadow md:block">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    {/* Total Receipts */}
                    <div className="rounded-lg bg-gray-50 p-4">
                        <div className="flex items-center gap-2">
                            <Receipt className="text-gray-600" size={20} />
                            <div className="text-sm font-medium text-gray-700">Total Receipts</div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-gray-900">{receipts.length}</div>
                    </div>

                    {/* Total Amount Received */}
                    <div className="rounded-lg bg-green-50 p-4">
                        <div className="flex items-center gap-2">
                            <DollarSign className="text-green-600" size={20} />
                            <div className="text-sm font-medium text-green-700">Total Amount Received</div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-green-900">{formatCurrency(totalAmount)}</div>
                    </div>

                    {/* Average Receipt Amount */}
                    <div className="rounded-lg bg-blue-50 p-4">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="text-blue-600" size={20} />
                            <div className="text-sm font-medium text-gray-700">Average Receipt Amount</div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(averageAmount)}</div>
                    </div>

                    {/* Outstanding Balance */}
                    <div className="rounded-lg bg-gray-100 p-4">
                        <div className="flex items-center gap-2">
                            <CreditCard className="text-gray-600" size={20} />
                            <div className="text-sm font-medium text-gray-700">Outstanding Balance</div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(agent.outstanding || 0)}</div>
                    </div>
                </div>
            </div>

            {/* Payment Mode Distribution */}
            <div className="mt-4 rounded-lg border bg-gray-50 p-3 md:p-4">
                <h3 className="mb-2 text-sm font-semibold text-gray-700">Payment Mode Distribution:</h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {(() => {
                        const modeCounts = {}
                        receipts.forEach((receipt) => {
                            const mode = receipt.paymentMode || 'Unknown'
                            modeCounts[mode] = (modeCounts[mode] || 0) + 1
                        })

                        return Object.entries(modeCounts).map(([mode, count]) => (
                            <div key={mode} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm">
                                <div className="flex items-center gap-2">
                                    <CreditCard size={14} className="text-gray-500" />
                                    <span className="text-xs font-medium text-gray-700">{formatPaymentMode(mode)}</span>
                                </div>
                                <span className="text-xs font-bold text-green-600">{count}</span>
                            </div>
                        ))
                    })()}
                </div>
            </div>
        </div>
    )
}

export default PaymentReceiptsPage

// for responsive

// import { useEffect, useState } from 'react'
// import { useParams } from 'react-router-dom'
// import { toast } from 'sonner'

// import { AxiosInstance } from '@/utils/api'

// const PaymentReceiptsPage = () => {
//     const { agentId } = useParams()
//     const [agent, setAgent] = useState({})
//     const [receipts, setReceipts] = useState([])
//     const [loading, setLoading] = useState(true)
//     const [filters, setFilters] = useState({
//         startDate: '',
//         endDate: '',
//         refSearch: '',
//         paymentMode: '',
//     })

//     useEffect(() => {
//         const fetchAgent = async () => {
//             try {
//                 const res = await AxiosInstance.get(`/agents/${agentId}`)
//                 setAgent(res?.agent || {})
//             } catch (error) {
//                 console.error('Error fetching agent:', error)
//             }
//         }

//         const fetchReceipts = async () => {
//             try {
//                 setLoading(true)
//                 const res = await AxiosInstance.get(`/agents/all-transactions/${agentId}`)
//                 console.log('API Response:', res?.transactions)

//                 // Filter only credit transactions (payments) for receipts
//                 const creditTransactions = (res?.transactions || []).filter((txn) => txn.type === 'credit')
//                 setReceipts(creditTransactions)
//             } catch (error) {
//                 console.error('Error fetching receipts:', error)
//                 toast.error('Failed to fetch payment receipts')
//             } finally {
//                 setLoading(false)
//             }
//         }

//         fetchAgent()
//         fetchReceipts()
//     }, [agentId])

//     const handleFilter = () => {
//         const { startDate, endDate, refSearch, paymentMode } = filters

//         let filteredData = receipts

//         // Filter by reference number
//         if (refSearch.trim()) {
//             const searchTerm = refSearch.trim().toLowerCase()
//             filteredData = filteredData.filter((receipt) => receipt.ref?.toLowerCase().includes(searchTerm) || receipt.remark?.toLowerCase().includes(searchTerm))
//         }

//         // Filter by payment mode
//         if (paymentMode) {
//             filteredData = filteredData.filter((receipt) => receipt.paymentMode?.toLowerCase().includes(paymentMode.toLowerCase()))
//         }

//         // Filter by date range
//         if (startDate) {
//             const start = new Date(startDate).setHours(0, 0, 0, 0)
//             filteredData = filteredData.filter((receipt) => new Date(receipt.date).getTime() >= start)
//         }

//         if (endDate) {
//             const end = new Date(endDate).setHours(23, 59, 59, 999)
//             filteredData = filteredData.filter((receipt) => new Date(receipt.date).getTime() <= end)
//         }

//         return filteredData
//     }

//     const handleReset = () => {
//         setFilters({
//             startDate: '',
//             endDate: '',
//             refSearch: '',
//             paymentMode: '',
//         })
//     }

//     const filteredReceipts = handleFilter()

//     const formatCurrency = (amount) => {
//         if (!amount) return '₹0'
//         return new Intl.NumberFormat('en-IN', {
//             style: 'currency',
//             currency: 'INR',
//             minimumFractionDigits: 0,
//             maximumFractionDigits: 0,
//         }).format(amount)
//     }

//     const formatDate = (dateString) => {
//         if (!dateString) return '-'
//         return new Date(dateString).toLocaleDateString('en-GB', {
//             day: 'numeric',
//             month: 'short',
//             year: 'numeric',
//         })
//     }

//     const formatPaymentMode = (mode) => {
//         if (!mode) return '-'
//         // Convert snake_case to Title Case
//         return mode
//             .split('_')
//             .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//             .join(' ')
//     }

//     const getPaymentModes = () => {
//         const modes = new Set()
//         receipts.forEach((receipt) => {
//             if (receipt.paymentMode) {
//                 modes.add(receipt.paymentMode)
//             }
//         })
//         return Array.from(modes)
//     }

//     return (
//         <div className="min-h-screen bg-gray-50 p-6">
//             <div className="mb-6 flex items-start justify-between">
//                 <div>
//                     <h1 className="text-2xl font-bold text-gray-800">Payment Receipt(s)</h1>

//                     <div className="mt-1">
//                         <span className="text-lg font-semibold text-gray-700">
//                             {agent.agentName} [ID: {agent.agentCode || agentId}]
//                         </span>
//                     </div>
//                 </div>

//                 <div className="mt-1">
//                     <span className={`text-lg font-bold ${agent.outstanding < 0 ? 'text-red-600' : 'text-green-600'}`}>
//                         Outstanding Balance: {formatCurrency(agent.outstanding || 0)}
//                     </span>
//                 </div>
//             </div>

//             {/* Compact Filter Section */}
//             <div className="mb-4 rounded-lg border border-gray-300 bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-3 shadow-sm">
//                 <div className="flex flex-wrap items-end gap-3">
//                     {/* Search */}
//                     <div className="min-w-[180px] flex-1">
//                         <label className="mb-0.5 block text-xs font-semibold text-gray-700">Search</label>
//                         <input
//                             type="text"
//                             placeholder="Ref / Remark"
//                             value={filters.refSearch}
//                             onChange={(e) => setFilters({ ...filters, refSearch: e.target.value })}
//                             className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
//                         />
//                     </div>

//                     {/* Payment Mode */}
//                     <div className="min-w-[180px]">
//                         <label className="mb-0.5 block text-xs font-semibold text-gray-700">Payment Mode</label>
//                         <select
//                             value={filters.paymentMode}
//                             onChange={(e) => setFilters({ ...filters, paymentMode: e.target.value })}
//                             className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
//                         >
//                             <option value="">All Modes</option>
//                             {getPaymentModes().map((mode) => (
//                                 <option key={mode} value={mode}>
//                                     {formatPaymentMode(mode)}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     {/* Start Date */}
//                     <div className="min-w-[130px]">
//                         <label className="mb-0.5 block text-xs font-semibold text-gray-700">From</label>
//                         <input
//                             type="date"
//                             value={filters.startDate}
//                             onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
//                             className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
//                         />
//                     </div>

//                     {/* End Date */}
//                     <div className="min-w-[130px]">
//                         <label className="mb-0.5 block text-xs font-semibold text-gray-700">To</label>
//                         <input
//                             type="date"
//                             value={filters.endDate}
//                             onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
//                             className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
//                         />
//                     </div>

//                     {/* Clear */}
//                     <div className="self-end">
//                         <button onClick={handleReset} className="rounded-md bg-gray-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-gray-700">
//                             Clear
//                         </button>
//                     </div>
//                 </div>
//             </div>

//             {/* Table Container */}
//             <div className="overflow-hidden rounded-lg bg-white shadow">
//                 <div className="overflow-x-auto">
//                     <table className="min-w-full divide-y divide-gray-200">
//                         <thead className="bg-gray-100">
//                             <tr>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Receipt #</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Payment Date</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Payment Mode</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Amount</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Transaction Details</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Balance</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Remarks</th>
//                             </tr>
//                         </thead>
//                         <tbody className="divide-y divide-gray-200 bg-white">
//                             {loading ? (
//                                 <tr>
//                                     <td colSpan="7" className="px-6 py-8 text-center">
//                                         <div className="flex justify-center">
//                                             <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-transparent"></div>
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ) : filteredReceipts.length === 0 ? (
//                                 <tr>
//                                     <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
//                                         No payment receipts found
//                                     </td>
//                                 </tr>
//                             ) : (
//                                 filteredReceipts.map((receipt) => (
//                                     <tr key={receipt._id} className="hover:bg-gray-50">
//                                         <td className="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">{receipt.ref || '-'}</td>
//                                         <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{formatDate(receipt.date)}</td>
//                                         <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{formatPaymentMode(receipt.paymentMode)}</td>
//                                         <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-green-600">{formatCurrency(receipt.amount || 0)}</td>
//                                         <td className="px-6 py-4 text-sm text-gray-800">
//                                             {receipt.transactionDetails ? (
//                                                 <div className="text-xs">
//                                                     {[
//                                                         receipt.transactionDetails.from,
//                                                         receipt.transactionDetails.to,
//                                                         receipt.transactionDetails.travelDate
//                                                             ? new Date(receipt.transactionDetails.travelDate).toLocaleDateString('en-GB', {
//                                                                   day: 'numeric',
//                                                                   month: 'short',
//                                                               })
//                                                             : null,
//                                                         receipt.transactionDetails.seat ? `${receipt.transactionDetails.seat} Seat` : null,
//                                                         receipt.transactionDetails.pnr ? `PNR: ${receipt.transactionDetails.pnr}` : null,
//                                                         receipt.transactionDetails.passengerName,
//                                                     ]
//                                                         .filter(Boolean)
//                                                         .join('/') || 'No transaction details'}
//                                                 </div>
//                                             ) : (
//                                                 'No transaction details'
//                                             )}
//                                         </td>
//                                         <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-900">{formatCurrency(receipt.balance || 0)}</td>
//                                         <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{receipt.remark || '-'}</td>
//                                     </tr>
//                                 ))
//                             )}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>

//             {/* Summary Section */}
//             <div className="mt-6 rounded-lg border border-gray-300 bg-white p-4 shadow">
//                 <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
//                     {/* Total Receipts */}
//                     <div className="rounded-lg bg-gray-50 p-4">
//                         <div className="text-sm font-medium text-gray-700">Total Receipts</div>
//                         <div className="text-2xl font-bold text-gray-900">{receipts.length}</div>
//                     </div>

//                     {/* Total Amount Received */}
//                     <div className="rounded-lg bg-green-50 p-4">
//                         <div className="text-sm font-medium text-green-700">Total Amount Received</div>
//                         <div className="text-2xl font-bold text-green-900">{formatCurrency(receipts.reduce((sum, receipt) => sum + (receipt.amount || 0), 0))}</div>
//                     </div>

//                     {/* Average Receipt Amount */}
//                     <div className="rounded-lg bg-gray-100 p-4">
//                         <div className="text-sm font-medium text-gray-700">Average Receipt Amount</div>
//                         <div className="text-2xl font-bold text-gray-900">
//                             {formatCurrency(receipts.length > 0 ? receipts.reduce((sum, receipt) => sum + (receipt.amount || 0), 0) / receipts.length : 0)}
//                         </div>
//                     </div>

//                     {/* Outstanding Balance */}
//                     <div className="rounded-lg bg-gray-50 p-4">
//                         <div className="text-sm font-medium text-gray-700">Outstanding Balance</div>
//                         <div className="text-2xl font-bold text-gray-900">{formatCurrency(agent.outstanding || 0)}</div>
//                     </div>
//                 </div>
//             </div>

//             {/* Payment Mode Distribution */}
//             <div className="mt-4 rounded-lg border bg-gray-50 p-4">
//                 <h3 className="mb-2 text-sm font-semibold text-gray-700">Payment Mode Distribution:</h3>
//                 <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
//                     {(() => {
//                         const modeCounts = {}
//                         receipts.forEach((receipt) => {
//                             const mode = receipt.paymentMode || 'Unknown'
//                             modeCounts[mode] = (modeCounts[mode] || 0) + 1
//                         })

//                         return Object.entries(modeCounts).map(([mode, count]) => (
//                             <div key={mode} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm">
//                                 <span className="text-xs font-medium text-gray-700">{formatPaymentMode(mode)}</span>
//                                 <span className="text-xs font-bold text-green-600">{count} payments</span>
//                             </div>
//                         ))
//                     })()}
//                 </div>
//             </div>
//         </div>
//     )
// }

// export default PaymentReceiptsPage
