import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { AxiosInstance } from '@/utils/api'

export default function AgentStatement() {
    const { agentId } = useParams()
    const [a, setA] = useState({})
    const [transactions, setTnx] = useState([])
    const [filtered, setFiltered] = useState([])
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20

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
                console.log(tnx)

                // Sort transactions by createdAt (which includes time) in descending order (latest first)
                // Use createdAt for sorting as it's the actual timestamp of when the transaction was created
                const sortedTnx = tnx.sort((a, b) => {
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                })

                setTnx(sortedTnx)
                setFiltered(sortedTnx)
            } catch (error) {
                console.error(error)
            }
        }

        fetchAgent()
        getAllTransactions()
    }, [agentId])

    // Calculate current items to display
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem)
    const totalPages = Math.ceil(filtered.length / itemsPerPage)

    // Change page
    const paginate = (pageNumber) => setCurrentPage(pageNumber)

    // Generate page numbers
    const pageNumbers = []
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i)
    }

    // Format date with time
    const formatDateTime = (dateString) => {
        const date = new Date(dateString)
        return (
            date.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }) +
            ' ' +
            date.toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
            })
        )
    }

    // Format date without time for payment date
    const formatDateOnly = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
    }

    return (
        <div className="p-8">
            <div className="bg-main rounded-t px-4 py-2 font-semibold text-white">
                <h1>Agent Name: {a.agentName}</h1>
            </div>

            <div className="mx-auto space-y-2 rounded bg-white p-4 shadow-xl">
                {/* Removed Filter Section */}

                <div className="flex items-center justify-between">
                    <div className="flex w-full justify-between rounded border p-2">
                        <div>
                            <h2>To</h2>
                            <p className="font-bold text-red-700">{a.agentName}</p>
                            <p>
                                Company Mobile: {a.companyMobile} <br /> Contact: {a.contactMobile}
                            </p>
                            <p>Email: {a.companyEmail}</p>
                        </div>
                        <div>
                            <h2 className="text-main text-2xl font-semibold">Statement of Accounts</h2>
                            <p className="mt-1 text-right text-sm text-gray-600">
                                Page {currentPage} of {totalPages} | Showing {currentItems.length} of {filtered.length} transactions
                            </p>
                        </div>
                    </div>
                </div>

                <div className="my-4">
                    <table className="table-xs border-base-300 table border">
                        <thead className="bg-gray-100">
                            <tr className="text-xs font-medium">
                                <th className="border-x border-y border-gray-500 text-center">Ref</th>
                                <th className="border-x border-y border-gray-500 text-center">Date & Time</th>
                                <th className="border-x border-y border-gray-500 text-center">Payment Date</th>
                                <th className="border-x border-y border-gray-500 text-center">Transaction Detail</th>
                                <th className="border-x border-y border-gray-500 text-center">Debit</th>
                                <th className="border-x border-y border-gray-500 text-center">Credit</th>
                                <th className="border-x border-y border-gray-500 text-center">Balance</th>
                                <th className="border-x border-y border-gray-500 text-center">Remark</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentItems?.length === 0 && (
                                <tr className="text-xs font-medium">
                                    <th className="border-x border-y border-gray-500 text-center" colSpan={8}>
                                        No transactions found
                                    </th>
                                </tr>
                            )}
                            {currentItems?.map((t, i) => (
                                <tr key={t._id} className="text-xs font-medium">
                                    <td className="border-x border-y border-gray-500 text-center">{t.ref}</td>
                                    <td className="border-x border-y border-gray-500 text-center">{formatDateTime(t.createdAt)}</td>
                                    <td className="border-x border-y border-gray-500 text-center">{formatDateOnly(t.date)}</td>
                                    <td className="border-x border-y border-gray-500 text-center">
                                        {t.transactionDetails ? (
                                            <>
                                                {t.transactionDetails.from || '-'}/{t.transactionDetails.to || '-'}/
                                                {t.transactionDetails.travelDate
                                                    ? new Date(t.transactionDetails.travelDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                                                    : '-'}
                                                /{t.transactionDetails.seat || '-'}/{t.transactionDetails.pnr || '-'}/{t.transactionDetails.passengerName || '-'}
                                            </>
                                        ) : (
                                            'No Transaction'
                                        )}
                                    </td>
                                    <td className="border-x border-y border-gray-500 text-center">{t.type === 'debit' ? t.amount : '-'}</td>
                                    <td className="border-x border-y border-gray-500 text-center">{t.type === 'credit' ? t.amount : '-'}</td>
                                    <td className="border-x border-y border-gray-500 text-center">{t.balance}</td>
                                    <td className="border-x border-y border-gray-500 text-center">{t.remark}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Section */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t pt-4">
                        <div>
                            <button
                                onClick={() => paginate(currentPage - 1)}
                                disabled={currentPage === 1}
                                className={`rounded px-4 py-1 text-sm font-semibold ${currentPage === 1 ? 'cursor-not-allowed bg-gray-300 text-gray-500' : 'bg-main text-white'}`}
                            >
                                Previous
                            </button>
                        </div>

                        <div className="flex items-center space-x-1">
                            {pageNumbers.map((number) => {
                                // Show first page, last page, and pages around current page
                                if (number === 1 || number === totalPages || (number >= currentPage - 1 && number <= currentPage + 1)) {
                                    return (
                                        <button
                                            key={number}
                                            onClick={() => paginate(number)}
                                            className={`h-8 w-8 rounded text-sm font-semibold ${currentPage === number ? 'bg-main text-white' : 'bg-gray-300 text-black'}`}
                                        >
                                            {number}
                                        </button>
                                    )
                                }

                                // Show ellipsis
                                if (number === 2 && currentPage > 3) {
                                    return (
                                        <span key="ellipsis1" className="px-2">
                                            ...
                                        </span>
                                    )
                                }
                                if (number === totalPages - 1 && currentPage < totalPages - 2) {
                                    return (
                                        <span key="ellipsis2" className="px-2">
                                            ...
                                        </span>
                                    )
                                }

                                return null
                            })}
                        </div>

                        <div>
                            <button
                                onClick={() => paginate(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className={`rounded px-4 py-1 text-sm font-semibold ${currentPage === totalPages ? 'cursor-not-allowed bg-gray-300 text-gray-500' : 'bg-main text-white'}`}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
