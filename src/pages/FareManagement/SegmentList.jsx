import { useState } from 'react'
import { ChevronDown, ChevronUp, Edit, Filter, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import Pagination from '@/components/Pagination'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import useSegments from '@/hooks/useSegments'
import { AxiosInstance } from '@/utils/api'

export default function SegmentList() {
    const { segments, refetchSegments, loading, page, setPage, totalPage } = useSegments()
    const [selectedIds, setSelectedIds] = useState([])
    const [showFilter, setShowFilter] = useState(false)

    // 🔹 Confirmation modal state
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [deleteType, setDeleteType] = useState(null) // "single" or "multiple"
    const [deleteId, setDeleteId] = useState(null)

    // 🔹 Filter form state
    const [filters, setFilters] = useState({
        fareId: '',
        fromAirport: '',
        toAirport: '',
        departFromDate: '',
        airline: '',
        alertPrice: '',
        currentPrice: '',
        apiCount: '',
        status: '',
        updatedAt: '',
    })

    const toggleSelect = (id) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
    }

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredSegments.length) {
            setSelectedIds([])
        } else {
            setSelectedIds(filteredSegments.map((seg) => seg._id))
        }
    }

    const confirmDeleteMultiple = () => {
        if (!selectedIds.length) {
            toast.error('No segments selected')
            return
        }
        setDeleteType('multiple')
        setConfirmOpen(true)
    }

    const confirmDeleteSingle = (id) => {
        setDeleteType('single')
        setDeleteId(id)
        setConfirmOpen(true)
    }

    const handleDeleteConfirmed = async () => {
        try {
            if (deleteType === 'multiple') {
                await AxiosInstance.delete('/segments/delete-many', { data: { ids: selectedIds } })
                toast.success('Segments deleted')
                setSelectedIds([])
            } else if (deleteType === 'single' && deleteId) {
                await AxiosInstance.delete(`/segments/${deleteId}`)
                toast.success('Segment deleted')
            }
            refetchSegments()
        } catch (error) {
            toast.error(error?.message)
        } finally {
            setConfirmOpen(false)
            setDeleteId(null)
            setDeleteType(null)
        }
    }

    // 🔹 Apply filters on segments
    const filteredSegments = segments.filter((seg) => {
        return (
            (filters.fareId === '' || seg?.fareId?.toLowerCase().includes(filters.fareId.toLowerCase())) &&
            (filters.fromAirport === '' || seg?.fromAirport?.toLowerCase().includes(filters.fromAirport.toLowerCase())) &&
            (filters.toAirport === '' || seg?.toAirport?.toLowerCase().includes(filters.toAirport.toLowerCase())) &&
            (filters.departFromDate === '' || new Date(seg.departFromDate).toISOString().slice(0, 10) === filters.departFromDate) &&
            (filters.airline === '' || seg.airline.some((a) => a.code.toLowerCase().includes(filters.airline.toLowerCase()))) &&
            (filters.alertPrice === '' || String(seg.alertPrice).includes(filters.alertPrice)) &&
            (filters.currentPrice === '' || String(seg.currentPrice || '').includes(filters.currentPrice)) &&
            (filters.apiCount === '' || String(seg.apiCount || '').includes(filters.apiCount)) &&
            (filters.status === '' || seg.status?.toLowerCase().includes(filters.status.toLowerCase())) &&
            (filters.updatedAt === '' || new Date(seg.updatedAt).toLocaleString().includes(filters.updatedAt))
        )
    })

    const handleResetFilters = () => {
        setFilters({
            fareId: '',
            fromAirport: '',
            toAirport: '',
            departFromDate: '',
            airline: '',
            alertPrice: '',
            currentPrice: '',
            apiCount: '',
            status: '',
            updatedAt: '',
        })
    }

    return (
        <div className="p-4 md:p-6">
            <div className="w-full space-y-4 rounded bg-white px-4 py-6 shadow-xl md:px-8">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <h1 className="text-xl font-bold md:text-2xl">Fare Alert List</h1>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                        <Button variant="outline" onClick={() => setShowFilter(!showFilter)} className="flex items-center gap-2">
                            <Filter size={16} />
                            <span className="hidden sm:inline">{showFilter ? 'Close Filter' : 'Filter'}</span>
                            {showFilter ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </Button>
                        <Button variant="outline" onClick={confirmDeleteMultiple} className="flex items-center gap-2">
                            <Trash2 size={16} />
                            <span className="hidden sm:inline">Delete Selected</span>
                            <span className="sm:hidden">Delete</span>
                        </Button>
                        <Link to="/add-segment" className="w-full sm:w-auto">
                            <Button variant="outline" className="flex w-full items-center gap-2 sm:w-auto">
                                <Plus size={16} />
                                <span className="hidden sm:inline">Add Fare Alert</span>
                                <span className="sm:hidden">Add</span>
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* 🔹 Collapsible Filter Panel */}
                {showFilter && (
                    <div className="mb-4 space-y-3 rounded border bg-white p-4 shadow-md">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            <Input type="text" placeholder="Fare ID" value={filters.fareId} onChange={(e) => setFilters({ ...filters, fareId: e.target.value })} />
                            <Input type="text" placeholder="From Airport" value={filters.fromAirport} onChange={(e) => setFilters({ ...filters, fromAirport: e.target.value })} />
                            <Input type="text" placeholder="To Airport" value={filters.toAirport} onChange={(e) => setFilters({ ...filters, toAirport: e.target.value })} />
                            <Input
                                type="date"
                                placeholder="Depart Date"
                                value={filters.departFromDate}
                                onChange={(e) => setFilters({ ...filters, departFromDate: e.target.value })}
                            />
                            <Input type="text" placeholder="Airline" value={filters.airline} onChange={(e) => setFilters({ ...filters, airline: e.target.value })} />
                            <Input type="number" placeholder="Alert Price" value={filters.alertPrice} onChange={(e) => setFilters({ ...filters, alertPrice: e.target.value })} />
                            <Input
                                type="number"
                                placeholder="Current Price"
                                value={filters.currentPrice}
                                onChange={(e) => setFilters({ ...filters, currentPrice: e.target.value })}
                            />
                            <Input type="number" placeholder="Api Count" value={filters.apiCount} onChange={(e) => setFilters({ ...filters, apiCount: e.target.value })} />
                            <Input type="text" placeholder="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} />
                            <Input type="text" placeholder="Updated At" value={filters.updatedAt} onChange={(e) => setFilters({ ...filters, updatedAt: e.target.value })} />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button className="bg-main rounded px-4 py-2 text-white" onClick={() => setShowFilter(false)}>
                                Apply Filters
                            </button>
                            <button className="rounded bg-gray-200 px-4 py-2 text-black" onClick={handleResetFilters}>
                                Reset
                            </button>
                        </div>
                    </div>
                )}

                {/* Selected Count Badge */}
                {selectedIds.length > 0 && (
                    <div className="rounded-lg bg-blue-50 p-3">
                        <div className="flex items-center justify-between">
                            <div className="text-sm font-medium text-blue-700">
                                {selectedIds.length} segment{selectedIds.length !== 1 ? 's' : ''} selected
                            </div>
                            <button onClick={() => setSelectedIds([])} className="text-sm font-medium text-blue-600 hover:text-blue-800">
                                Clear
                            </button>
                        </div>
                    </div>
                )}

                {/* Confirmation modal */}
                {confirmOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
                        <div className="mx-4 w-full max-w-md rounded-lg bg-white p-6 text-center shadow-lg">
                            <h2 className="mb-4 text-lg font-bold">Are you sure?</h2>
                            <p className="mb-6 text-gray-600">
                                {deleteType === 'multiple' ? `You are about to delete ${selectedIds.length} segments.` : 'This action will permanently delete this segment.'}
                            </p>
                            <div className="flex justify-center gap-4">
                                <button onClick={() => setConfirmOpen(false)} className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300">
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
                <div className="hidden overflow-x-auto border shadow-md md:block">
                    <table className="table w-full border">
                        <thead className="bg-gray-200">
                            <tr className="text-sm font-medium">
                                <th className="border-y border-gray-300 text-center">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.length === filteredSegments.length && filteredSegments.length > 0}
                                        onChange={toggleSelectAll}
                                        className="h-4 w-4"
                                    />
                                </th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Fare ID</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">From Airport</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">To Airport</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Depart Date</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Airlines</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Alert Price</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Current Price</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Api Count</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Status</th>
                                <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Update Date</th>
                                <th className="border-y border-gray-300 text-center text-sm font-bold text-black">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan="12" className="border-base-300 border py-4 text-center">
                                        Fetching...
                                    </td>
                                </tr>
                            )}
                            {!loading && !filteredSegments.length && (
                                <tr>
                                    <td colSpan="12" className="border-base-300 border py-4 text-center">
                                        No segments found
                                    </td>
                                </tr>
                            )}
                            {filteredSegments.map((segment) => (
                                <tr key={segment._id} className="hover:bg-gray-100">
                                    <td className="border-base-300 border text-center">
                                        <input type="checkbox" checked={selectedIds.includes(segment._id)} onChange={() => toggleSelect(segment._id)} className="h-4 w-4" />
                                    </td>
                                    <td className="border-base-300 border text-center text-sm">{segment.fareId || '-'}</td>
                                    <td className="border-base-300 border text-center text-sm uppercase">{segment.fromAirport}</td>
                                    <td className="border-base-300 border text-center text-sm uppercase">{segment.toAirport}</td>
                                    <td className="border-base-300 border text-center text-sm">{new Date(segment.departFromDate).toLocaleDateString()}</td>
                                    <td className="border-base-300 border text-center text-sm">
                                        {segment.airline.map((a, i) => (
                                            <span key={i} className="uppercase">
                                                {a.code}
                                                {i < segment.airline.length - 1 ? ', ' : ''}
                                            </span>
                                        ))}
                                    </td>
                                    <td className="border-base-300 border text-center text-sm">{segment.alertPrice}</td>
                                    <td className="border-base-300 border text-center text-sm">{segment?.currentPrice ? segment.currentPrice : '-'}</td>
                                    <td className="border-base-300 border text-center text-sm">{segment?.apiCount}</td>
                                    <td className="border-base-300 border text-center text-sm">{segment?.status}</td>
                                    <td className="border-base-300 border text-center text-sm">{new Date(segment.updatedAt).toLocaleString()}</td>
                                    <td className="border-base-300 flex gap-2 border px-2 py-2">
                                        <Link
                                            to={`/edit-segment/${segment._id}`}
                                            className="inline-flex flex-1 items-center justify-center gap-1 rounded border bg-blue-500 px-2 py-1 text-xs text-white hover:bg-blue-600 sm:px-4 sm:text-sm"
                                        >
                                            <Edit size={14} className="sm:hidden" />
                                            <span className="hidden sm:inline">Edit</span>
                                        </Link>
                                        <button
                                            className="bg-main inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded border px-2 py-1 text-xs text-white hover:bg-red-700 sm:px-4 sm:text-sm"
                                            onClick={() => confirmDeleteSingle(segment._id)}
                                        >
                                            <Trash2 size={14} className="sm:hidden" />
                                            <span className="hidden sm:inline">Delete</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="space-y-4 md:hidden">
                    {loading && <div className="rounded-lg border p-4 text-center text-gray-500">Fetching segments...</div>}

                    {!loading && !filteredSegments.length && <div className="rounded-lg border p-4 text-center text-gray-500">No segments found</div>}

                    {filteredSegments.map((segment) => (
                        <div key={segment._id} className="rounded-lg border bg-white p-4 shadow-sm">
                            <div className="mb-3 flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <input type="checkbox" checked={selectedIds.includes(segment._id)} onChange={() => toggleSelect(segment._id)} className="h-4 w-4" />
                                    <div>
                                        <div className="font-bold text-gray-900">{segment.fareId || 'N/A'}</div>
                                        <div className="text-sm font-medium text-blue-600">
                                            {segment.fromAirport?.toUpperCase()} → {segment.toAirport?.toUpperCase()}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-medium text-gray-700">{segment.status}</div>
                                    <div className="text-xs text-gray-500">Updated: {new Date(segment.updatedAt).toLocaleDateString()}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <div className="text-xs font-medium text-gray-500">Depart Date</div>
                                    <div className="text-sm font-medium">{new Date(segment.departFromDate).toLocaleDateString()}</div>
                                </div>
                                <div>
                                    <div className="text-xs font-medium text-gray-500">Airlines</div>
                                    <div className="text-sm font-medium">
                                        {segment.airline.map((a, i) => (
                                            <span key={i} className="uppercase">
                                                {a.code}
                                                {i < segment.airline.length - 1 ? ', ' : ''}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs font-medium text-gray-500">Alert Price</div>
                                    <div className="text-sm font-bold text-green-600">{segment.alertPrice}</div>
                                </div>
                                <div>
                                    <div className="text-xs font-medium text-gray-500">Current Price</div>
                                    <div className="text-sm font-medium">{segment?.currentPrice ? segment.currentPrice : '-'}</div>
                                </div>
                                <div>
                                    <div className="text-xs font-medium text-gray-500">API Count</div>
                                    <div className="text-sm font-medium">{segment?.apiCount || '0'}</div>
                                </div>
                            </div>

                            <div className="mt-4 flex gap-2">
                                <Link
                                    to={`/edit-segment/${segment._id}`}
                                    className="flex flex-1 items-center justify-center gap-1 rounded bg-blue-500 px-3 py-2 text-sm font-medium text-white hover:bg-blue-600"
                                >
                                    <Edit size={16} />
                                    Edit
                                </Link>
                                <button
                                    className="bg-main flex flex-1 items-center justify-center gap-1 rounded px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                                    onClick={() => confirmDeleteSingle(segment._id)}
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                <div className="my-4">
                    <Pagination page={page} setPage={setPage} totalPage={totalPage} />
                </div>
            </div>
        </div>
    )
}

// for responsive

// import { useState } from 'react'
// import { Link } from 'react-router-dom'
// import { toast } from 'sonner'

// import Pagination from '@/components/Pagination'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import useSegments from '@/hooks/useSegments'
// import { AxiosInstance } from '@/utils/api'

// export default function SegmentList() {
//     const { segments, refetchSegments, loading, page, setPage, totalPage } = useSegments()
//     const [selectedIds, setSelectedIds] = useState([])
//     const [showFilter, setShowFilter] = useState(false)

//     // 🔹 Confirmation modal state
//     const [confirmOpen, setConfirmOpen] = useState(false)
//     const [deleteType, setDeleteType] = useState(null) // "single" or "multiple"
//     const [deleteId, setDeleteId] = useState(null)

//     // 🔹 Filter form state
//     const [filters, setFilters] = useState({
//         fareId: '',
//         fromAirport: '',
//         toAirport: '',
//         departFromDate: '',
//         airline: '',
//         alertPrice: '',
//         currentPrice: '',
//         apiCount: '',
//         status: '',
//         updatedAt: '',
//     })

//     const toggleSelect = (id) => {
//         setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
//     }

//     const toggleSelectAll = () => {
//         if (selectedIds.length === filteredSegments.length) {
//             setSelectedIds([])
//         } else {
//             setSelectedIds(filteredSegments.map((seg) => seg._id))
//         }
//     }

//     const confirmDeleteMultiple = () => {
//         if (!selectedIds.length) {
//             toast.error('No segments selected')
//             return
//         }
//         setDeleteType('multiple')
//         setConfirmOpen(true)
//     }

//     const confirmDeleteSingle = (id) => {
//         setDeleteType('single')
//         setDeleteId(id)
//         setConfirmOpen(true)
//     }

//     const handleDeleteConfirmed = async () => {
//         try {
//             if (deleteType === 'multiple') {
//                 await AxiosInstance.delete('/segments/delete-many', { data: { ids: selectedIds } })
//                 toast.success('Segments deleted')
//                 setSelectedIds([])
//             } else if (deleteType === 'single' && deleteId) {
//                 await AxiosInstance.delete(`/segments/${deleteId}`)
//                 toast.success('Segment deleted')
//             }
//             refetchSegments()
//         } catch (error) {
//             toast.error(error?.message)
//         } finally {
//             setConfirmOpen(false)
//             setDeleteId(null)
//             setDeleteType(null)
//         }
//     }

//     // 🔹 Apply filters on segments
//     const filteredSegments = segments.filter((seg) => {
//         return (
//             (filters.fareId === '' || seg?.fareId?.toLowerCase().includes(filters.fareId.toLowerCase())) &&
//             (filters.fromAirport === '' || seg?.fromAirport?.toLowerCase().includes(filters.fromAirport.toLowerCase())) &&
//             (filters.toAirport === '' || seg?.toAirport?.toLowerCase().includes(filters.toAirport.toLowerCase())) &&
//             (filters.departFromDate === '' || new Date(seg.departFromDate).toISOString().slice(0, 10) === filters.departFromDate) &&
//             (filters.airline === '' || seg.airline.some((a) => a.code.toLowerCase().includes(filters.airline.toLowerCase()))) &&
//             (filters.alertPrice === '' || String(seg.alertPrice).includes(filters.alertPrice)) &&
//             (filters.currentPrice === '' || String(seg.currentPrice || '').includes(filters.currentPrice)) &&
//             (filters.apiCount === '' || String(seg.apiCount || '').includes(filters.apiCount)) &&
//             (filters.status === '' || seg.status?.toLowerCase().includes(filters.status.toLowerCase())) &&
//             (filters.updatedAt === '' || new Date(seg.updatedAt).toLocaleString().includes(filters.updatedAt))
//         )
//     })

//     const handleResetFilters = () => {
//         setFilters({
//             fareId: '',
//             fromAirport: '',
//             toAirport: '',
//             departFromDate: '',
//             airline: '',
//             alertPrice: '',
//             currentPrice: '',
//             apiCount: '',
//             status: '',
//             updatedAt: '',
//         })
//     }

//     return (
//         <div className="p-4">
//             <div className="w-full space-y-4 rounded bg-white px-8 py-6 shadow-xl">
//                 <div className="flex items-end justify-between">
//                     <h1 className="text-xl font-bold">Fare Alert List</h1>
//                     <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
//                         <Button variant="outline" onClick={() => setShowFilter(!showFilter)}>
//                             {showFilter ? 'Close Filter' : 'Filter'}
//                         </Button>
//                         <Button variant="outline" onClick={confirmDeleteMultiple}>
//                             Delete Selected
//                         </Button>
//                         <Link to="/add-segment" className="w-full sm:w-auto">
//                             <Button variant="outline">Add Fare Alert</Button>
//                         </Link>
//                     </div>
//                 </div>

//                 {/* 🔹 Collapsible Filter Panel */}
//                 {showFilter && (
//                     <div className="mb-4 space-y-3 rounded border bg-white p-4 shadow-md">
//                         <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
//                             <Input type="text" placeholder="Fare ID" value={filters.fareId} onChange={(e) => setFilters({ ...filters, fareId: e.target.value })} />
//                             <Input type="text" placeholder="From Airport" value={filters.fromAirport} onChange={(e) => setFilters({ ...filters, fromAirport: e.target.value })} />
//                             <Input type="text" placeholder="To Airport" value={filters.toAirport} onChange={(e) => setFilters({ ...filters, toAirport: e.target.value })} />
//                             <Input
//                                 type="date"
//                                 placeholder="Depart Date"
//                                 value={filters.departFromDate}
//                                 onChange={(e) => setFilters({ ...filters, departFromDate: e.target.value })}
//                             />
//                             <Input type="text" placeholder="Airline" value={filters.airline} onChange={(e) => setFilters({ ...filters, airline: e.target.value })} />
//                             <Input type="number" placeholder="Alert Price" value={filters.alertPrice} onChange={(e) => setFilters({ ...filters, alertPrice: e.target.value })} />
//                             <Input
//                                 type="number"
//                                 placeholder="Current Price"
//                                 value={filters.currentPrice}
//                                 onChange={(e) => setFilters({ ...filters, currentPrice: e.target.value })}
//                             />
//                             <Input type="number" placeholder="Api Count" value={filters.apiCount} onChange={(e) => setFilters({ ...filters, apiCount: e.target.value })} />
//                             <Input type="text" placeholder="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} />
//                             <Input type="text" placeholder="Updated At" value={filters.updatedAt} onChange={(e) => setFilters({ ...filters, updatedAt: e.target.value })} />
//                         </div>
//                         <div className="flex justify-end gap-2">
//                             <button className="bg-main rounded px-4 py-2 text-white" onClick={() => setShowFilter(false)}>
//                                 Apply Filters
//                             </button>
//                             <button className="rounded bg-gray-200 px-4 py-2 text-black" onClick={handleResetFilters}>
//                                 Reset
//                             </button>
//                         </div>
//                     </div>
//                 )}
//                 {/* Confirmation modal */}
//                 {confirmOpen && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
//                         <div className="w-96 rounded-lg bg-white p-6 text-center shadow-lg">
//                             <h2 className="mb-4 text-lg font-bold">Are you sure?</h2>
//                             <p className="mb-6 text-gray-600">
//                                 {deleteType === 'multiple' ? `You are about to delete ${selectedIds.length} segments.` : 'This action will permanently delete this segment.'}
//                             </p>
//                             <div className="flex justify-center gap-4">
//                                 <button onClick={() => setConfirmOpen(false)} className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300">
//                                     Cancel
//                                 </button>
//                                 <button onClick={handleDeleteConfirmed} className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">
//                                     Confirm Delete
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 )}
//                 {/* table */}
//                 <div className="overflow-x-auto border shadow-md">
//                     <table className="table-sm border-base-300 table border">
//                         <thead className="bg-gray-200">
//                             <tr className="text-sm font-medium">
//                                 <th className="border-y border-gray-300 text-center">
//                                     <input type="checkbox" checked={selectedIds.length === filteredSegments.length && filteredSegments.length > 0} onChange={toggleSelectAll} />
//                                 </th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Fare ID</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">From Airport</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">To Airport</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Depart Date</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Airlines</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Alert Price</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Current Price</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Api Count</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Status</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Update Date</th>
//                                 <th className="border-y border-gray-300 text-center text-sm font-bold text-black">Action</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {loading && (
//                                 <tr>
//                                     <td colSpan="12" className="border-base-300 border text-center">
//                                         Fetching...
//                                     </td>
//                                 </tr>
//                             )}
//                             {!loading && !filteredSegments.length && (
//                                 <tr>
//                                     <td colSpan="12" className="border-base-300 border text-center">
//                                         No segments found
//                                     </td>
//                                 </tr>
//                             )}
//                             {filteredSegments.map((segment) => (
//                                 <tr key={segment._id} className="hover:bg-gray-100">
//                                     <td className="border-base-300 border text-center">
//                                         <input type="checkbox" checked={selectedIds.includes(segment._id)} onChange={() => toggleSelect(segment._id)} />
//                                     </td>
//                                     <td className="border-base-300 border text-center text-sm">{segment.fareId || '-'}</td>
//                                     <td className="border-base-300 border text-center text-sm uppercase">{segment.fromAirport}</td>
//                                     <td className="border-base-300 border text-center text-sm uppercase">{segment.toAirport}</td>
//                                     <td className="border-base-300 border text-center text-sm">{new Date(segment.departFromDate).toLocaleDateString()}</td>
//                                     <td className="border-base-300 border text-center text-sm">
//                                         {segment.airline.map((a, i) => (
//                                             <span key={i} className="uppercase">
//                                                 {a.code}
//                                                 {i < segment.airline.length - 1 ? ', ' : ''}
//                                             </span>
//                                         ))}
//                                     </td>
//                                     <td className="border-base-300 border text-center text-sm">{segment.alertPrice}</td>
//                                     <td className="border-base-300 border text-center text-sm">{segment?.currentPrice ? segment.currentPrice : '-'}</td>
//                                     <td className="border-base-300 border text-center text-sm">{segment?.apiCount}</td>
//                                     <td className="border-base-300 border text-center text-sm">{segment?.status}</td>
//                                     <td className="border-base-300 border text-center text-sm">{new Date(segment.updatedAt).toLocaleString()}</td>
//                                     <td className="border-base-300 flex gap-2 border text-center">
//                                         <Link
//                                             to={`/edit-segment/${segment._id}`}
//                                             className="inline-block flex-1 rounded border bg-blue-500 px-4 py-1 text-white capitalize hover:bg-blue-600"
//                                         >
//                                             edit
//                                         </Link>
//                                         <button
//                                             className="bg-main inline-block flex-1 cursor-pointer rounded border px-4 py-1 text-white capitalize hover:bg-red-700"
//                                             onClick={() => confirmDeleteSingle(segment._id)}
//                                         >
//                                             delete
//                                         </button>
//                                     </td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                     <div className="my-4">
//                         <Pagination page={page} setPage={setPage} totalPage={totalPage} />
//                     </div>
//                 </div>
//             </div>
//         </div>
//     )
// }
