import { useEffect, useState } from 'react'
import { BarChart3, Calendar, CreditCard, Filter, RefreshCw, Search, TrendingDown, TrendingUp } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { AxiosInstance } from '@/utils/api'

const InvoicesPage = () => {
    const { agentId } = useParams()
    const [agent, setAgent] = useState({})
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        refSearch: '',
        type: '',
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

        const fetchTransactions = async () => {
            try {
                setLoading(true)
                const res = await AxiosInstance.get(`/agents/all-transactions/${agentId}`)
                console.log('API Response:', res?.transactions)
                setTransactions(res?.transactions || [])
            } catch (error) {
                console.error('Error fetching transactions:', error)
                toast.error('Failed to fetch transactions')
            } finally {
                setLoading(false)
            }
        }

        fetchAgent()
        fetchTransactions()
    }, [agentId])

    const handleFilter = () => {
        const { startDate, endDate, refSearch, type } = filters

        let filteredData = transactions

        // Filter by reference number
        if (refSearch.trim()) {
            const searchTerm = refSearch.trim().toLowerCase()
            filteredData = filteredData.filter(
                (txn) =>
                    txn.ref?.toLowerCase().includes(searchTerm) || txn.remark?.toLowerCase().includes(searchTerm) || txn.transactionDetails?.pnr?.toLowerCase().includes(searchTerm)
            )
        }

        // Filter by transaction type (credit/debit)
        if (type) {
            filteredData = filteredData.filter((txn) => txn.type === type)
        }

        // Filter by date range (using date field)
        if (startDate) {
            const start = new Date(startDate).setHours(0, 0, 0, 0)
            filteredData = filteredData.filter((txn) => new Date(txn.date).getTime() >= start)
        }

        if (endDate) {
            const end = new Date(endDate).setHours(23, 59, 59, 999)
            filteredData = filteredData.filter((txn) => new Date(txn.date).getTime() <= end)
        }

        return filteredData
    }

    const handleReset = () => {
        setFilters({
            startDate: '',
            endDate: '',
            refSearch: '',
            type: '',
        })
    }

    const filteredTransactions = handleFilter()

    const formatCurrency = (amount) => {
        if (!amount) return '₹0'
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount)
    }

    const getStatus = (transaction) => {
        if (transaction.type === 'credit') {
            return 'Payment Received'
        } else if (transaction.type === 'debit') {
            return 'Booking Made'
        }
        return 'Completed'
    }

    const getStatusColor = (transaction) => {
        if (transaction.type === 'credit') {
            return 'bg-green-100 text-green-800'
        } else if (transaction.type === 'debit') {
            return 'bg-blue-100 text-blue-800'
        }
        return 'bg-gray-100 text-gray-800'
    }

    const formatTransactionDetails = (transaction) => {
        if (!transaction.transactionDetails) {
            return 'No transaction details'
        }

        const { from, to, travelDate, seat, pnr, passengerName } = transaction.transactionDetails

        const parts = [
            from ? `${from}` : '',
            to ? `${to}` : '',
            travelDate ? new Date(travelDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '',
            seat ? `${seat}Seat` : '',
            pnr ? `Pnr:${pnr}` : '',
            passengerName ? `${passengerName}` : '',
        ].filter((part) => part !== '')

        return parts.join('/') || transaction.remark || 'No details'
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

    // Calculate summary statistics
    const totalCredit = transactions.filter((txn) => txn.type === 'credit').reduce((sum, txn) => sum + (txn.amount || 0), 0)
    const totalDebit = transactions.filter((txn) => txn.type === 'debit').reduce((sum, txn) => sum + (txn.amount || 0), 0)

    return (
        <div className="min-h-screen bg-gray-50 p-3 md:p-6">
            {/* Header Section */}
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-gray-800 md:text-2xl">Transaction Statement</h1>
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
                            <label className="mb-1 block text-xs font-semibold text-gray-700 md:mb-0.5">Search Ref / PNR</label>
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

                        {/* Type */}
                        <div className="w-full md:w-auto">
                            <label className="mb-1 block text-xs font-semibold text-gray-700 md:mb-0.5">Type</label>
                            <div className="relative">
                                <CreditCard className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <select
                                    value={filters.type}
                                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                                    className="w-full rounded-md border border-gray-300 py-2 pr-2 pl-8 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
                                >
                                    <option value="">All Types</option>
                                    <option value="credit">Credit</option>
                                    <option value="debit">Debit</option>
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
                        <BarChart3 size={16} className="text-gray-600" />
                        <div className="text-xs font-medium text-gray-700">Total</div>
                    </div>
                    <div className="mt-1 text-lg font-bold text-gray-900">{transactions.length}</div>
                </div>

                <div className="rounded-lg bg-green-50 p-3">
                    <div className="flex items-center gap-2">
                        <TrendingUp size={16} className="text-green-600" />
                        <div className="text-xs font-medium text-green-700">Credit</div>
                    </div>
                    <div className="mt-1 text-lg font-bold text-green-900">{formatCurrency(totalCredit)}</div>
                </div>

                <div className="rounded-lg bg-blue-50 p-3">
                    <div className="flex items-center gap-2">
                        <TrendingDown size={16} className="text-blue-600" />
                        <div className="text-xs font-medium text-blue-700">Debit</div>
                    </div>
                    <div className="mt-1 text-lg font-bold text-blue-900">{formatCurrency(totalDebit)}</div>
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
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Ref #</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Transaction Details</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Payment Mode</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Balance</th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="px-6 py-8 text-center">
                                        <div className="flex justify-center">
                                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-transparent"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                                        No transactions found
                                    </td>
                                </tr>
                            ) : (
                                filteredTransactions.map((txn) => (
                                    <tr key={txn._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{formatDate(txn.date)}</td>
                                        <td className="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">{txn.ref || '-'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-800">{formatTransactionDetails(txn)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(txn)}`}>{getStatus(txn)}</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{txn.paymentMode || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className={`text-sm font-semibold ${txn.type === 'credit' ? 'text-green-600' : 'text-blue-600'}`}>
                                                {txn.type === 'credit' ? '+' : '-'}
                                                {formatCurrency(txn.amount || 0)}
                                            </div>
                                            <div className="text-xs text-gray-500">Type: {txn.type}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-900">{formatCurrency(txn.balance || 0)}</td>
                                        <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{txn.remark || '-'}</td>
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
                                        <div className="h-4 w-24 rounded bg-gray-200"></div>
                                        <div className="h-4 w-16 rounded bg-gray-200"></div>
                                    </div>
                                    <div className="h-4 w-32 rounded bg-gray-200"></div>
                                    <div className="h-4 w-40 rounded bg-gray-200"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="rounded-lg border border-gray-300 bg-white p-6 text-center">
                        <p className="text-gray-500">No transactions found</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filteredTransactions.map((txn) => (
                            <div key={txn._id} className="rounded-lg border bg-white p-4 shadow-sm">
                                <div className="space-y-3">
                                    {/* Header */}
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="text-xs font-semibold text-gray-700">Ref: {txn.ref || '-'}</div>
                                            <div className="text-sm font-medium text-gray-900">{formatDateShort(txn.date)}</div>
                                        </div>
                                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(txn)}`}>
                                            {txn.type === 'credit' ? 'Credit' : 'Debit'}
                                        </span>
                                    </div>

                                    {/* Transaction Details */}
                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Details</div>
                                        <div className="text-sm text-gray-800">{formatTransactionDetails(txn)}</div>
                                    </div>

                                    {/* Amount and Balance */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Amount</div>
                                            <div className={`text-sm font-semibold ${txn.type === 'credit' ? 'text-green-600' : 'text-blue-600'}`}>
                                                {txn.type === 'credit' ? '+' : '-'}
                                                {formatCurrency(txn.amount || 0)}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Balance</div>
                                            <div className="text-sm font-semibold text-gray-900">{formatCurrency(txn.balance || 0)}</div>
                                        </div>
                                    </div>

                                    {/* Payment Mode and Remarks */}
                                    <div className="grid grid-cols-2 gap-3 border-t pt-3">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Payment Mode</div>
                                            <div className="text-sm text-gray-800">{txn.paymentMode || '-'}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Status</div>
                                            <div className="text-sm text-gray-800">{getStatus(txn)}</div>
                                        </div>
                                    </div>

                                    {/* Remarks */}
                                    {txn.remark && (
                                        <div className="rounded bg-gray-50 p-2">
                                            <div className="text-xs font-medium text-gray-500">Remarks</div>
                                            <div className="text-sm text-gray-700">{txn.remark}</div>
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
                    {/* Total Transactions */}
                    <div className="rounded-lg bg-gray-50 p-4">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="text-gray-600" size={20} />
                            <div className="text-sm font-medium text-gray-700">Total Transactions</div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-gray-900">{transactions.length}</div>
                    </div>

                    {/* Total Credit */}
                    <div className="rounded-lg bg-green-50 p-4">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="text-green-600" size={20} />
                            <div className="text-sm font-medium text-green-700">Total Credit (Payments)</div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-green-900">{formatCurrency(totalCredit)}</div>
                    </div>

                    {/* Total Debit */}
                    <div className="rounded-lg bg-blue-50 p-4">
                        <div className="flex items-center gap-2">
                            <TrendingDown className="text-blue-600" size={20} />
                            <div className="text-sm font-medium text-blue-700">Total Debit (Bookings)</div>
                        </div>
                        <div className="mt-2 text-2xl font-bold text-blue-900">{formatCurrency(totalDebit)}</div>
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

            {/* Transaction Type Legend */}
            <div className="mt-4 rounded-lg border bg-gray-50 p-3 md:p-4">
                <h3 className="mb-2 text-sm font-semibold text-gray-700">Transaction Legend:</h3>
                <div className="flex flex-wrap gap-3 md:gap-4">
                    <div className="flex items-center">
                        <div className="mr-2 h-3 w-3 rounded-full bg-green-500"></div>
                        <span className="text-xs text-gray-600">Credit (Payment Received)</span>
                    </div>
                    <div className="flex items-center">
                        <div className="mr-2 h-3 w-3 rounded-full bg-blue-500"></div>
                        <span className="text-xs text-gray-600">Debit (Booking Made)</span>
                    </div>
                    <div className="flex items-center">
                        <div className="mr-2 h-3 w-3 rounded-full bg-gray-500"></div>
                        <span className="text-xs text-gray-600">Other Transactions</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default InvoicesPage

// for responsive

// import { useEffect, useState } from 'react'
// import { useParams } from 'react-router-dom'
// import { toast } from 'sonner'

// import { AxiosInstance } from '@/utils/api'

// const InvoicesPage = () => {
//     const { agentId } = useParams()
//     const [agent, setAgent] = useState({})
//     const [transactions, setTransactions] = useState([])
//     const [loading, setLoading] = useState(true)
//     const [filters, setFilters] = useState({
//         startDate: '',
//         endDate: '',
//         refSearch: '',
//         type: '',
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

//         const fetchTransactions = async () => {
//             try {
//                 setLoading(true)
//                 const res = await AxiosInstance.get(`/agents/all-transactions/${agentId}`)
//                 console.log('API Response:', res?.transactions)
//                 setTransactions(res?.transactions || [])
//             } catch (error) {
//                 console.error('Error fetching transactions:', error)
//                 toast.error('Failed to fetch transactions')
//             } finally {
//                 setLoading(false)
//             }
//         }

//         fetchAgent()
//         fetchTransactions()
//     }, [agentId])

//     const handleFilter = () => {
//         const { startDate, endDate, refSearch, type } = filters

//         let filteredData = transactions

//         // Filter by reference number
//         if (refSearch.trim()) {
//             const searchTerm = refSearch.trim().toLowerCase()
//             filteredData = filteredData.filter(
//                 (txn) =>
//                     txn.ref?.toLowerCase().includes(searchTerm) || txn.remark?.toLowerCase().includes(searchTerm) || txn.transactionDetails?.pnr?.toLowerCase().includes(searchTerm)
//             )
//         }

//         // Filter by transaction type (credit/debit)
//         if (type) {
//             filteredData = filteredData.filter((txn) => txn.type === type)
//         }

//         // Filter by date range (using date field)
//         if (startDate) {
//             const start = new Date(startDate).setHours(0, 0, 0, 0)
//             filteredData = filteredData.filter((txn) => new Date(txn.date).getTime() >= start)
//         }

//         if (endDate) {
//             const end = new Date(endDate).setHours(23, 59, 59, 999)
//             filteredData = filteredData.filter((txn) => new Date(txn.date).getTime() <= end)
//         }

//         return filteredData
//     }

//     const handleReset = () => {
//         setFilters({
//             startDate: '',
//             endDate: '',
//             refSearch: '',
//             type: '',
//         })
//     }

//     const filteredTransactions = handleFilter()

//     const formatCurrency = (amount) => {
//         if (!amount) return '₹0'
//         return new Intl.NumberFormat('en-IN', {
//             style: 'currency',
//             currency: 'INR',
//             minimumFractionDigits: 0,
//             maximumFractionDigits: 0,
//         }).format(amount)
//     }

//     const getStatus = (transaction) => {
//         if (transaction.type === 'credit') {
//             return 'Payment Received'
//         } else if (transaction.type === 'debit') {
//             return 'Booking Made'
//         }
//         return 'Completed'
//     }

//     const getStatusColor = (transaction) => {
//         if (transaction.type === 'credit') {
//             return 'bg-green-100 text-green-800'
//         } else if (transaction.type === 'debit') {
//             return 'bg-blue-100 text-blue-800'
//         }
//         return 'bg-gray-100 text-gray-800'
//     }

//     const formatTransactionDetails = (transaction) => {
//         if (!transaction.transactionDetails) {
//             return 'No transaction details'
//         }

//         const { from, to, travelDate, seat, pnr, passengerName } = transaction.transactionDetails

//         const parts = [
//             from ? `${from}` : '',
//             to ? `${to}` : '',
//             travelDate ? new Date(travelDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '',
//             seat ? `${seat}Seat` : '',
//             pnr ? `Pnr:${pnr}` : '',
//             passengerName ? `${passengerName}` : '',
//         ].filter((part) => part !== '')

//         return parts.join('/') || transaction.remark || 'No details'
//     }

//     const formatDate = (dateString) => {
//         if (!dateString) return '-'
//         return new Date(dateString).toLocaleDateString('en-GB', {
//             day: 'numeric',
//             month: 'short',
//             year: 'numeric',
//         })
//     }

//     return (
//         <div className="min-h-screen bg-gray-50 p-6">
//             <div className="mb-6 flex items-start justify-between">
//                 <div>
//                     <h1 className="text-2xl font-bold text-gray-800">Transaction Statement</h1>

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
//                             placeholder="Ref / PNR"
//                             value={filters.refSearch}
//                             onChange={(e) => setFilters({ ...filters, refSearch: e.target.value })}
//                             className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
//                         />
//                     </div>

//                     {/* Type */}
//                     <div className="min-w-[150px]">
//                         <label className="mb-0.5 block text-xs font-semibold text-gray-700">Type</label>
//                         <select
//                             value={filters.type}
//                             onChange={(e) => setFilters({ ...filters, type: e.target.value })}
//                             className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
//                         >
//                             <option value="">All</option>
//                             <option value="credit">Credit</option>
//                             <option value="debit">Debit</option>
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
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Date</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Ref #</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Transaction Details</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Status</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Payment Mode</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Amount</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Balance</th>
//                                 <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase">Remarks</th>
//                             </tr>
//                         </thead>
//                         <tbody className="divide-y divide-gray-200 bg-white">
//                             {loading ? (
//                                 <tr>
//                                     <td colSpan="8" className="px-6 py-8 text-center">
//                                         <div className="flex justify-center">
//                                             <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-transparent"></div>
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ) : filteredTransactions.length === 0 ? (
//                                 <tr>
//                                     <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
//                                         No transactions found
//                                     </td>
//                                 </tr>
//                             ) : (
//                                 filteredTransactions.map((txn) => (
//                                     <tr key={txn._id} className="hover:bg-gray-50">
//                                         <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{formatDate(txn.date)}</td>
//                                         <td className="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">{txn.ref || '-'}</td>
//                                         <td className="px-6 py-4 text-sm text-gray-800">{formatTransactionDetails(txn)}</td>
//                                         <td className="px-6 py-4 whitespace-nowrap">
//                                             <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(txn)}`}>{getStatus(txn)}</span>
//                                         </td>
//                                         <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{txn.paymentMode || '-'}</td>
//                                         <td className="px-6 py-4 whitespace-nowrap">
//                                             <div className={`text-sm font-semibold ${txn.type === 'credit' ? 'text-green-600' : 'text-blue-600'}`}>
//                                                 {txn.type === 'credit' ? '+' : '-'}
//                                                 {formatCurrency(txn.amount || 0)}
//                                             </div>
//                                             <div className="text-xs text-gray-500">Type: {txn.type}</div>
//                                         </td>
//                                         <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-900">{formatCurrency(txn.balance || 0)}</td>
//                                         <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-800">{txn.remark || '-'}</td>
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
//                     {/* Total Transactions */}
//                     <div className="rounded-lg bg-gray-50 p-4">
//                         <div className="text-sm font-medium text-gray-700">Total Transactions</div>
//                         <div className="text-2xl font-bold text-gray-900">{transactions.length}</div>
//                     </div>

//                     {/* Total Credit */}
//                     <div className="rounded-lg bg-green-50 p-4">
//                         <div className="text-sm font-medium text-green-700">Total Credit (Payments)</div>
//                         <div className="text-2xl font-bold text-green-900">
//                             {formatCurrency(transactions.filter((txn) => txn.type === 'credit').reduce((sum, txn) => sum + (txn.amount || 0), 0))}
//                         </div>
//                     </div>

//                     {/* Total Debit */}
//                     <div className="rounded-lg bg-blue-50 p-4">
//                         <div className="text-sm font-medium text-blue-700">Total Debit (Bookings)</div>
//                         <div className="text-2xl font-bold text-blue-900">
//                             {formatCurrency(transactions.filter((txn) => txn.type === 'debit').reduce((sum, txn) => sum + (txn.amount || 0), 0))}
//                         </div>
//                     </div>

//                     {/* Outstanding Balance */}
//                     <div className="rounded-lg bg-gray-100 p-4">
//                         <div className="text-sm font-medium text-gray-700">Outstanding Balance</div>
//                         <div className="text-2xl font-bold text-gray-900">{formatCurrency(agent.outstanding || 0)}</div>
//                     </div>
//                 </div>
//             </div>

//             {/* Transaction Type Legend */}
//             <div className="mt-4 rounded-lg border bg-gray-50 p-4">
//                 <h3 className="mb-2 text-sm font-semibold text-gray-700">Transaction Legend:</h3>
//                 <div className="flex flex-wrap gap-4">
//                     <div className="flex items-center">
//                         <div className="mr-2 h-3 w-3 rounded-full bg-green-500"></div>
//                         <span className="text-xs text-gray-600">Credit (Payment Received)</span>
//                     </div>
//                     <div className="flex items-center">
//                         <div className="mr-2 h-3 w-3 rounded-full bg-blue-500"></div>
//                         <span className="text-xs text-gray-600">Debit (Booking Made)</span>
//                     </div>
//                     <div className="flex items-center">
//                         <div className="mr-2 h-3 w-3 rounded-full bg-gray-500"></div>
//                         <span className="text-xs text-gray-600">Other Transactions</span>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     )
// }

// export default InvoicesPage
