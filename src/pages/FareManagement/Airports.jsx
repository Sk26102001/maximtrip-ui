import { useEffect, useState } from 'react'
import { Building, Edit, Filter, Globe, MapPin, Plane, Plus, Search, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import Pagination from '@/components/Pagination'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { AxiosInstance } from '@/utils/api'

export default function Airports() {
    const [airports, setAirports] = useState([])
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [totalPage, setTotalPage] = useState(1)
    const [deleteId, setDeleteId] = useState(null)

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchAirports()
        }, 500)
        return () => clearTimeout(timeout)
    }, [search, page])

    const fetchAirports = async () => {
        try {
            setLoading(true)
            const res = await AxiosInstance.get(`/airports?q=${search}&page=${page}&limit=20`)
            setAirports(res.airports)
            setTotalPage(res.totalPage)
        } catch (err) {
            console.error('Error fetching airports:', err?.message || err)
            toast.error('Failed to fetch airports')
        } finally {
            setLoading(false)
        }
    }

    const confirmDeleteSingle = (id) => {
        setDeleteId(id)
    }

    const handleDeleteConfirmed = async () => {
        try {
            await AxiosInstance.delete(`/airports/${deleteId}`)
            toast.success('Airport deleted successfully')
            fetchAirports()
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to delete airport')
        } finally {
            setDeleteId(null)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
            {/* Header Section */}
            <div className="mb-6 rounded-lg bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Airports</h1>
                        <p className="mt-1 text-sm text-gray-600">Manage airport information and details</p>
                    </div>

                    <Link to="/add-airport" className="w-full sm:w-auto">
                        <Button className="w-full sm:w-auto">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Airport
                        </Button>
                    </Link>
                </div>

                {/* Search Section */}
                <div className="relative">
                    <div className="relative">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search airports by name, code, city, or country..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pr-4 pl-10"
                        />
                    </div>
                    <div className="mt-2 flex items-center text-xs text-gray-500">
                        <Filter className="mr-1 h-3 w-3" />
                        <span>Type to filter airports...</span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="rounded-lg bg-white shadow-sm">
                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full min-w-[1024px]">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Code</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Airport Details</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">City</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Airports</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Type</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Country</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
                                            <p className="mt-2 text-sm text-gray-600">Loading airports...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : airports.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-8 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-500">
                                            <Plane className="h-12 w-12 opacity-20" />
                                            <p className="mt-2 text-sm">No airports found</p>
                                            {search && <p className="text-xs">Try adjusting your search terms</p>}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                airports.map((airport) => (
                                    <tr key={airport._id} className="hover:bg-gray-50">
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                                                    <Plane className="h-5 w-5 text-blue-600" />
                                                </div>
                                                <div className="ml-3">
                                                    <span className="text-lg font-bold text-blue-600 uppercase">{airport.airportCode}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="font-medium text-gray-900">{airport.airportName}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center">
                                                <MapPin className="mr-2 h-4 w-4 text-gray-400" />
                                                <span className="capitalize">{airport.airportCity}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800">
                                                {airport.noOfAirports || '0'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span
                                                className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${airport.isAirportCity ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}
                                            >
                                                {airport.isAirportCity ? 'Airport City' : 'Regular Airport'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center">
                                                <Globe className="mr-2 h-4 w-4 text-gray-400" />
                                                <div>
                                                    <div className="font-medium capitalize">{airport.countryName}</div>
                                                    <div className="text-xs text-gray-500 uppercase">{airport.countryCode}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center space-x-2">
                                                <Link to={`/edit-airport/${airport._id}`}>
                                                    <Button variant="outline" size="sm" className="h-8">
                                                        <Edit className="h-3 w-3" />
                                                        <span className="ml-1 hidden sm:inline">Edit</span>
                                                    </Button>
                                                </Link>
                                                <Button variant="destructive" size="sm" className="h-8" onClick={() => confirmDeleteSingle(airport._id)}>
                                                    <Trash2 className="h-3 w-3" />
                                                    <span className="ml-1 hidden sm:inline">Delete</span>
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-8">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
                            <p className="mt-2 text-sm text-gray-600">Loading airports...</p>
                        </div>
                    ) : airports.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                            <Plane className="h-16 w-16 opacity-20" />
                            <p className="mt-2 text-sm">No airports found</p>
                            {search && <p className="text-xs">Try adjusting your search terms</p>}
                        </div>
                    ) : (
                        <div className="space-y-3 p-4">
                            {airports.map((airport) => (
                                <div key={airport._id} className="rounded-lg border border-gray-200 p-4 shadow-sm">
                                    {/* Header */}
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                                                <Plane className="h-6 w-6 text-blue-600" />
                                            </div>
                                            <div className="ml-3">
                                                <h3 className="text-xl font-bold text-blue-600 uppercase">{airport.airportCode}</h3>
                                                <p className="text-sm font-medium text-gray-900">{airport.airportName}</p>
                                            </div>
                                        </div>
                                        <span
                                            className={`rounded-full px-2 py-1 text-xs font-medium ${airport.isAirportCity ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}
                                        >
                                            {airport.isAirportCity ? 'City' : 'Regular'}
                                        </span>
                                    </div>

                                    {/* Details Grid */}
                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <div className="rounded-lg bg-gray-50 p-3">
                                            <div className="flex items-center">
                                                <MapPin className="mr-2 h-4 w-4 text-gray-400" />
                                                <div>
                                                    <p className="text-xs text-gray-500">City</p>
                                                    <p className="font-medium capitalize">{airport.airportCity}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="rounded-lg bg-gray-50 p-3">
                                            <div className="flex items-center">
                                                <Building className="mr-2 h-4 w-4 text-gray-400" />
                                                <div>
                                                    <p className="text-xs text-gray-500">Airports</p>
                                                    <p className="font-medium">{airport.noOfAirports || '0'}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-span-2 rounded-lg bg-gray-50 p-3">
                                            <div className="flex items-center">
                                                <Globe className="mr-2 h-4 w-4 text-gray-400" />
                                                <div>
                                                    <p className="text-xs text-gray-500">Country</p>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium capitalize">{airport.countryName}</span>
                                                        <span className="rounded bg-gray-200 px-2 py-0.5 text-xs uppercase">{airport.countryCode}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-4 flex gap-2">
                                        <Link to={`/edit-airport/${airport._id}`} className="flex-1">
                                            <Button variant="outline" className="w-full">
                                                <Edit className="mr-2 h-4 w-4" />
                                                Edit
                                            </Button>
                                        </Link>
                                        <Button variant="destructive" className="flex-1" onClick={() => confirmDeleteSingle(airport._id)}>
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {airports.length > 0 && (
                    <div className="border-t border-gray-200 p-4">
                        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                            <p className="text-sm text-gray-600">
                                Showing <span className="font-medium">{(page - 1) * 20 + 1}</span> to <span className="font-medium">{Math.min(page * 20, airports.length)}</span> of{' '}
                                <span className="font-medium">{totalPage * 20}</span> airports
                            </p>
                            <Pagination page={page} setPage={setPage} totalPage={totalPage} />
                        </div>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Airport</DialogTitle>
                        <DialogDescription>This action cannot be undone. This will permanently delete the airport from the database.</DialogDescription>
                    </DialogHeader>

                    {deleteId && airports.find((a) => a._id === deleteId) && (
                        <div className="rounded-lg bg-red-50 p-4">
                            <div className="flex items-center">
                                <Plane className="mr-3 h-6 w-6 text-red-600" />
                                <div>
                                    <p className="font-semibold text-red-800">{airports.find((a) => a._id === deleteId)?.airportName}</p>
                                    <p className="text-sm text-red-600">Code: {airports.find((a) => a._id === deleteId)?.airportCode}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="sm:justify-start">
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="button" variant="destructive" onClick={handleDeleteConfirmed} className="ml-2">
                            Delete Airport
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

// for responsive

// import { useEffect, useState } from 'react'
// import { Link } from 'react-router-dom'
// import { toast } from 'sonner'

// import Pagination from '@/components/Pagination'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { AxiosInstance } from '@/utils/api'

// export default function Airports() {
//     const [airports, setAirports] = useState([])
//     const [loading, setLoading] = useState(false)
//     const [search, setSearch] = useState('')
//     const [page, setPage] = useState(1)
//     const [totalPage, setTotalPage] = useState(1)

//     const [confirmOpen, setConfirmOpen] = useState(false)
//     const [deleteId, setDeleteId] = useState(null)

//     useEffect(() => {
//         const timeout = setTimeout(() => {
//             fetchAirports()
//         }, 500)
//         return () => clearTimeout(timeout)
//     }, [search, page])

//     const fetchAirports = async () => {
//         try {
//             setLoading(true)
//             const res = await AxiosInstance.get(`/airports?q=${search}&page=${page}&limit=20`)
//             setAirports(res.airports)
//             setTotalPage(res.totalPage)
//         } catch (err) {
//             console.error('Error fetching airports:', err?.message || err)
//         } finally {
//             setLoading(false)
//         }
//     }

//     const confirmDeleteSingle = (id) => {
//         setDeleteId(id)
//         setConfirmOpen(true)
//     }

//     const handleDeleteConfirmed = async () => {
//         try {
//             await AxiosInstance.delete(`/airports/${deleteId}`)
//             toast.success('Airport deleted')
//             fetchAirports()
//         } catch (error) {
//             // toast.error(error?.response?.data?.message || "Failed to delete airport")
//         } finally {
//             setConfirmOpen(false)
//             setDeleteId(null)
//         }
//     }

//     return (
//         <div className="p-4">
//             <div className="rounded bg-white p-4 shadow-xl">
//                 <div className="mb-6 flex flex-col items-center justify-between gap-4 md:flex-row">
//                     <h1 className="text-2xl font-bold">Airports</h1>
//                     <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
//                         <Input type="text" placeholder="Search airports..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full md:w-64" />
//                         <Link to="/add-airport" className="w-full md:w-auto">
//                             <Button>Add Airport</Button>
//                         </Link>
//                     </div>
//                 </div>
//                 {confirmOpen && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
//                         <div className="w-96 rounded-lg bg-white p-6 text-center shadow-lg">
//                             <h2 className="mb-4 text-lg font-bold">Are you sure?</h2>
//                             <p className="mb-6 text-gray-600">This action will permanently delete this airport.</p>
//                             <div className="flex justify-center gap-4">
//                                 <button onClick={() => setConfirmOpen(false)} className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300">
//                                     Cancel
//                                 </button>
//                                 <button onClick={handleDeleteConfirmed} className="bg-main rounded px-4 py-2 text-white hover:bg-red-700">
//                                     Confirm Delete
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 )}
//                 <div className="overflow-x-auto  border bg-white shadow-md  ">
//                     <table className="table-sm border-base-300 table border">
//                         <thead className="bg-gray-200">
//                             <tr className="text-sm font-medium">
//                                 <th className="border-y border-gray-300 text-center px-4 py-3 font-bold text-black">Code</th>
//                                 <th className="border-x border-y border-gray-300 text-center font-bold text-black">Airport Name</th>
//                                 <th className="border-x border-y border-gray-300 text-center font-bold text-black">City</th>
//                                 <th className="border-x border-y border-gray-300 text-center font-bold text-black">Number of airports</th>
//                                 <th className="border-x border-y border-gray-300 text-center font-bold text-black">Is Airport City?</th>
//                                 <th className="border-x border-y border-gray-300 text-center font-bold text-black">Country</th>
//                                 <th className="border-x border-y border-gray-300 text-center font-bold text-black">Country Code</th>
//                                 <th className="border-y border-gray-300 text-center font-bold text-black">Actions</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {loading && (
//                                 <tr>
//                                     <td colSpan={8} className="text-center">
//                                         Fetching...
//                                     </td>
//                                 </tr>
//                             )}
//                             {!loading && !airports.length && (
//                                 <tr>
//                                     <td colSpan={8} className="border-base-300 border text-center text-xs">
//                                         No airports found.
//                                     </td>
//                                 </tr>
//                             )}
//                             {!!airports.length &&
//                                 airports.map((airport) => (
//                                     <tr key={airport._id} className="hover:bg-gray-50">
//                                         <td className="border-base-300 border text-center text-sm font-semibold uppercase">{airport.airportCode}</td>
//                                         <td className="border-base-300 border text-center text-sm">{airport.airportName}</td>
//                                         <td className="border-base-300 text-sm border text-center capitalize">{airport.airportCity}</td>
//                                         <td className="border-base-300 border text-center text-sm capitalize">{airport.noOfAirports || '-'}</td>
//                                         <td className="border-base-300 text-sm border text-center capitalize">{airport.isAirportCity ? 'Yes' : 'No'}</td>
//                                         <td className="border-base-300 border text-center text-sm capitalize">{airport.countryName}</td>
//                                         <td className="border-base-300 border text-center text-sm uppercase">{airport.countryCode}</td>
//                                         <td className="border-base-300 flex gap-2 border text-center text-sm">
//                                             <Link to={`/edit-airport/${airport._id}`} className="inline-block flex-1 rounded border px-4 py-1 capitalize bg-blue-500 text-white hover:bg-blue-600">
//                                                 edit
//                                             </Link>
//                                             <button
//                                                 className="inline-block flex-1 cursor-pointer rounded border hover:bg-red-700 bg-main text-white px-4 py-1 text-red-700 capitalize"
//                                                 onClick={() => confirmDeleteSingle(airport._id)}
//                                             >
//                                                 delete
//                                             </button>
//                                         </td>
//                                     </tr>
//                                 ))}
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
