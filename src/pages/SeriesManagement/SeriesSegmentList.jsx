import { useEffect, useState } from 'react'
import { Calendar, Clock, Edit2, Eye, List, Pencil, Plane, Plus, Trash } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import Pagination from '@/components/Pagination'
import { Button } from '@/components/ui/button'
import { AxiosInstance } from '@/utils/api'

export default function SeriesSegmentList() {
    const [series, setSeries] = useState([])
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [deleteId, setDeleteId] = useState(null)

    useEffect(() => {
        const fetchSeries = async () => {
            const res = await AxiosInstance.get('/series')
            setSeries(res?.series || [])
        }
        fetchSeries()
    }, [])

    // ✅ open confirm modal
    const confirmDeleteSingle = (id) => {
        setDeleteId(id)
        setConfirmOpen(true)
    }

    // ✅ delete after confirm
    const handleDeleteConfirmed = async () => {
        try {
            await AxiosInstance.delete(`/series/${deleteId}`)
            toast.success('Segment deleted')

            setSeries((prev) => prev.filter((item) => item._id !== deleteId))
        } catch (error) {
            toast.error('Delete failed')
        } finally {
            setConfirmOpen(false)
            setDeleteId(null)
        }
    }

    return (
        <div className="p-3 md:p-6">
            <div className="w-full space-y-6 rounded bg-white p-4 shadow-xl md:space-y-8 md:px-8 md:py-6">
                <div className="mb-4 flex flex-col gap-4 md:mb-6 md:flex-row md:items-end md:justify-between">
                    <h1 className="text-xl font-bold md:text-2xl">Series Segment List</h1>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                        <Link to="/add-series-segment-list" className="w-full sm:w-auto">
                            <Button variant="outline" className="bg-main hover:bg-main/90 w-full text-white md:w-auto">
                                Add Segment
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* ✅ CONFIRM MODAL (same as Airports) */}
                {confirmOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                        <div className="mx-4 w-full max-w-md rounded-lg bg-white p-4 text-center shadow-lg md:p-6">
                            <h2 className="mb-3 text-lg font-bold md:mb-4">Are you sure?</h2>
                            <p className="mb-4 text-sm text-gray-600 md:mb-6 md:text-base">This action will permanently delete this segment.</p>
                            <div className="flex flex-col gap-2 md:flex-row md:justify-center md:gap-4">
                                <button onClick={() => setConfirmOpen(false)} className="rounded border border-gray-300 bg-white px-4 py-2 hover:bg-gray-100">
                                    Cancel
                                </button>
                                <button onClick={handleDeleteConfirmed} className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">
                                    Confirm Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto border bg-white shadow-md md:block">
                    <table className="w-full min-w-max border-collapse">
                        <thead>
                            <tr className="border-t border-b border-gray-300 bg-gray-200">
                                <th className="border-r border-gray-300 px-4 py-3 text-center text-sm">Fare ID</th>
                                <th className="border-r border-gray-300 px-4 py-3 text-center text-sm">Sector</th>
                                <th className="border-r border-gray-300 px-4 py-3 text-center text-sm">Airline</th>
                                <th className="border-r border-gray-300 px-4 py-3 text-center text-sm">Duration</th>
                                <th className="border-r border-gray-300 px-4 py-3 text-center text-sm">Fare Type</th>
                                <th className="border-r border-gray-300 px-4 py-3 text-center text-sm">Status</th>
                                <th className="border-r border-gray-300 px-4 py-3 text-center text-sm">Inventory</th>
                                <th className="px-4 py-3 text-center text-sm">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {!series.length && (
                                <tr>
                                    <td colSpan={8} className="py-8 text-center text-gray-500">
                                        No series found.
                                    </td>
                                </tr>
                            )}

                            {series?.map((s, i) => (
                                <tr key={i} className={`hover:bg-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-white'} border-b border-gray-200`}>
                                    <td className="border-r border-gray-300 px-4 py-3 text-center">
                                        <div className="flex items-center justify-center gap-2 text-sm font-semibold">{s?.fareId}</div>
                                    </td>

                                    <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">
                                        <span className="font-bold">{s?.from?.city}</span> ({s?.departTime}) → <span className="font-bold">{s?.to?.city}</span> ({s?.arriveTime})
                                    </td>

                                    <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">
                                        <span className="font-bold capitalize">{s?.airlineName}</span> - {s?.airlineCode} - {s?.airlineNumber}
                                    </td>

                                    <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">{s?.duration || '-'}</td>
                                    <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">{s?.fareType || '-'}</td>
                                    <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">{s?.status || '-'}</td>

                                    <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">
                                        <div className="flex items-center justify-center gap-1">
                                            <Link
                                                to={`/series-segment-list/add-inventory/${s?._id}`}
                                                className="cursor-pointer rounded border border-gray-300 p-1.5 hover:bg-blue-50"
                                                title="Add Inventory"
                                            >
                                                <Plus size={16} className="text-blue-600" />
                                            </Link>

                                            <Link
                                                to={`/series-segment-list/inventory-list/${s?._id}`}
                                                className="cursor-pointer rounded border border-gray-300 p-1.5 hover:bg-green-50"
                                                title="View Inventory List"
                                            >
                                                <List size={16} className="text-green-600" />
                                            </Link>

                                            {/* ✅ DELETE */}
                                            <button
                                                onClick={() => confirmDeleteSingle(s?._id)}
                                                className="cursor-pointer rounded border border-red-300 p-1.5 hover:bg-red-50"
                                                title="Delete segment"
                                            >
                                                <Trash size={16} className="text-red-500 hover:text-red-700" />
                                            </button>
                                        </div>
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        <Link
                                            to={`/edit-series/${s?._id}`}
                                            className="inline-block cursor-pointer rounded border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-300"
                                        >
                                            Edit Segment
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden">
                    {!series.length ? (
                        <div className="rounded border border-gray-300 bg-white p-6 text-center">
                            <p className="text-gray-500">No series found.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {series?.map((s, i) => (
                                <div key={i} className="rounded border border-gray-300 bg-white p-4 shadow-sm">
                                    <div className="space-y-4">
                                        {/* Header */}
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <div className="text-xs font-semibold text-gray-500">Fare ID</div>
                                                    <div className="text-sm font-bold text-gray-900">{s?.fareId}</div>
                                                </div>
                                            </div>
                                            <div className="rounded bg-gray-100 px-2 py-1">
                                                <span className="text-xs font-medium text-gray-700">{s?.status || '-'}</span>
                                            </div>
                                        </div>

                                        {/* Sector */}
                                        <div className="rounded bg-blue-50 p-3">
                                            <div className="mb-1 flex items-center gap-2">
                                                <Plane size={14} className="text-blue-600" />
                                                <div className="text-xs font-semibold text-gray-700">Sector</div>
                                            </div>
                                            <div className="text-sm font-semibold text-gray-900">
                                                {s?.from?.city} → {s?.to?.city}
                                            </div>
                                            <div className="mt-1 text-xs text-gray-600">
                                                <div className="flex items-center gap-2">
                                                    <Clock size={12} />
                                                    <span>Depart: {s?.departTime}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock size={12} />
                                                    <span>Arrive: {s?.arriveTime}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Airline & Details */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="rounded bg-gray-50 p-2">
                                                <div className="text-xs font-semibold text-gray-700">Airline</div>
                                                <div className="text-sm text-gray-900">
                                                    <span className="font-medium">{s?.airlineCode}</span> - {s?.airlineNumber}
                                                </div>
                                                <div className="text-xs text-gray-600">{s?.airlineName}</div>
                                            </div>
                                            <div className="rounded bg-gray-50 p-2">
                                                <div className="text-xs font-semibold text-gray-700">Fare Type</div>
                                                <div className="text-sm text-gray-900">{s?.fareType || '-'}</div>
                                                <div className="text-xs text-gray-600">Duration: {s?.duration || '-'}</div>
                                            </div>
                                        </div>

                                        {/* Inventory Actions */}
                                        <div className="rounded border border-gray-200 p-3">
                                            <div className="mb-2 text-xs font-semibold text-gray-700">Inventory Actions</div>
                                            <div className="flex items-center justify-between gap-2">
                                                <Link
                                                    to={`/series-segment-list/add-inventory/${s?._id}`}
                                                    className="flex flex-1 items-center justify-center gap-1 rounded border border-blue-500 bg-blue-50 px-3 py-2 text-blue-600 hover:bg-blue-100"
                                                >
                                                    <Plus size={14} />
                                                    <span className="text-xs">Add</span>
                                                </Link>

                                                <Link
                                                    to={`/series-segment-list/inventory-list/${s?._id}`}
                                                    className="flex flex-1 items-center justify-center gap-1 rounded border border-green-500 bg-green-50 px-3 py-2 text-green-600 hover:bg-green-100"
                                                >
                                                    <Eye size={14} />
                                                    <span className="text-xs">View</span>
                                                </Link>

                                                <button
                                                    onClick={() => confirmDeleteSingle(s?._id)}
                                                    className="flex flex-1 items-center justify-center gap-1 rounded border border-red-500 bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100"
                                                >
                                                    <Trash size={14} />
                                                    <span className="text-xs">Delete</span>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Edit Segment Button */}
                                        <div>
                                            <Link
                                                to={`/edit-series/${s?._id}`}
                                                className="flex w-full items-center justify-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
                                            >
                                                <Edit2 size={14} />
                                                <span>Edit Segment</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="my-4">{/* Pagination if needed */}</div>
            </div>
        </div>
    )
}

// for responsive

// import { useEffect, useState } from 'react'
// import { List, Pencil, Plus, Trash } from 'lucide-react'
// import { Link } from 'react-router-dom'
// import { toast } from 'sonner'

// import Pagination from '@/components/Pagination'
// import { Button } from '@/components/ui/button'
// import { AxiosInstance } from '@/utils/api'

// export default function SeriesSegmentList() {
//     const [series, setSeries] = useState([])
//     const [confirmOpen, setConfirmOpen] = useState(false)
//     const [deleteId, setDeleteId] = useState(null)

//     useEffect(() => {
//         const fetchSeries = async () => {
//             const res = await AxiosInstance.get('/series')
//             setSeries(res?.series || [])
//         }
//         fetchSeries()
//     }, [])

//     // ✅ open confirm modal
//     const confirmDeleteSingle = (id) => {
//         setDeleteId(id)
//         setConfirmOpen(true)
//     }

//     // ✅ delete after confirm
//     const handleDeleteConfirmed = async () => {
//         try {
//             await AxiosInstance.delete(`/series/${deleteId}`)
//             toast.success('Segment deleted')

//             setSeries((prev) => prev.filter((item) => item._id !== deleteId))
//         } catch (error) {
//             toast.error('Delete failed')
//         } finally {
//             setConfirmOpen(false)
//             setDeleteId(null)
//         }
//     }

//     return (
//         <div className="p-6">
//             <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
//                 <div className="mb-6 flex items-end justify-between">
//                     <h1 className="text-2xl font-bold">Series Segment List</h1>
//                     <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
//                         <Link to="/add-series-segment-list" className="w-full sm:w-auto">
//                             <Button variant="outline" className="bg-main hover:bg-main/90 text-white">
//                                 Add Segment
//                             </Button>
//                         </Link>
//                     </div>
//                 </div>

//                 {/* ✅ CONFIRM MODAL (same as Airports) */}
//                 {confirmOpen && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//                         <div className="w-96 rounded-lg bg-white p-6 text-center shadow-lg">
//                             <h2 className="mb-4 text-lg font-bold">Are you sure?</h2>
//                             <p className="mb-6 text-gray-600">This action will permanently delete this segment.</p>
//                             <div className="flex justify-center gap-4">
//                                 <button onClick={() => setConfirmOpen(false)} className="rounded border border-gray-300 bg-white px-4 py-2 hover:bg-gray-100">
//                                     Cancel
//                                 </button>
//                                 <button onClick={handleDeleteConfirmed} className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">
//                                     Confirm Delete
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 )}

//                 <div className="overflow-x-auto border bg-white shadow-md">
//                     <table className="w-full min-w-max border-collapse">
//                         <thead>
//                             <tr className="border-t border-b border-gray-300 bg-gray-200">
//                                 <th className="border-r border-gray-300 px-4 py-3 text-center">Fare ID</th>
//                                 <th className="border-r border-gray-300 px-4 py-3 text-center">Sector</th>
//                                 <th className="border-r border-gray-300 px-4 py-3 text-center">Airline</th>
//                                 <th className="border-r border-gray-300 px-4 py-3 text-center">Duration</th>
//                                 <th className="border-r border-gray-300 px-4 py-3 text-center">Fare Type</th>
//                                 <th className="border-r border-gray-300 px-4 py-3 text-center">Status</th>
//                                 <th className="border-r border-gray-300 px-4 py-3 text-center">Inventory</th>
//                                 <th className="px-4 py-3 text-center">Action</th>
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {!series.length && (
//                                 <tr>
//                                     <td colSpan={8} className="py-8 text-center text-gray-500">
//                                         No series found.
//                                     </td>
//                                 </tr>
//                             )}

//                             {series?.map((s, i) => (
//                                 <tr key={i} className={`hover:bg-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-white'} border-b border-gray-200`}>
//                                     <td className="border-r border-gray-300 px-4 py-3 text-center">
//                                         <div className="flex items-center justify-center gap-2 text-sm font-semibold">{s?.fareId}</div>
//                                     </td>

//                                     <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">
//                                         <span className="font-bold">{s?.from?.city}</span> ({s?.departTime}) → <span className="font-bold">{s?.to?.city}</span> ({s?.arriveTime})
//                                     </td>

//                                     <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">
//                                         <span className="font-bold capitalize">{s?.airlineName}</span> - {s?.airlineCode} - {s?.airlineNumber}
//                                     </td>

//                                     <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">{s?.duration || '-'}</td>
//                                     <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">{s?.fareType || '-'}</td>
//                                     <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">{s?.status || '-'}</td>

//                                     <td className="border-r border-gray-300 px-4 py-3 text-center text-sm">
//                                         <div className="flex items-center justify-center gap-1">
//                                             <Link
//                                                 to={`/series-segment-list/add-inventory/${s?._id}`}
//                                                 className="cursor-pointer rounded border border-gray-300 p-1.5 hover:bg-blue-50"
//                                                 title="Add Inventory"
//                                             >
//                                                 <Plus size={16} className="text-blue-600" />
//                                             </Link>

//                                             <Link
//                                                 to={`/series-segment-list/inventory-list/${s?._id}`}
//                                                 className="cursor-pointer rounded border border-gray-300 p-1.5 hover:bg-green-50"
//                                                 title="View Inventory List"
//                                             >
//                                                 <List size={16} className="text-green-600" />
//                                             </Link>

//                                             {/* ✅ DELETE */}
//                                             <button
//                                                 onClick={() => confirmDeleteSingle(s?._id)}
//                                                 className="cursor-pointer rounded border border-red-300 p-1.5 hover:bg-red-50"
//                                                 title="Delete segment"
//                                             >
//                                                 <Trash size={16} className="text-red-500 hover:text-red-700" />
//                                             </button>
//                                         </div>
//                                     </td>

//                                     <td className="px-4 py-3 text-center">
//                                         <Link
//                                             to={`/edit-series/${s?._id}`}
//                                             className="inline-block cursor-pointer rounded border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-300"
//                                         >
//                                             Edit Segment
//                                         </Link>
//                                     </td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>

//                     <div className="my-4">{/* Pagination if needed */}</div>
//                 </div>
//             </div>
//         </div>
//     )
// }
