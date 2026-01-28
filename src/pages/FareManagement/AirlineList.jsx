import { useState } from 'react'
import { Edit, ImageOff, Loader2, Plane, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import useAirlines from '@/hooks/useAirlines'
import { AxiosInstance } from '@/utils/api'

export default function AirlineList() {
    const { airlines, loading, refetch } = useAirlines()
    const [deleteId, setDeleteId] = useState(null)
    const [deleteLoading, setDeleteLoading] = useState(false)

    const baseURL = AxiosInstance.defaults.baseURL.replace('/api', '')

    const confirmDelete = (id) => {
        setDeleteId(id)
    }

    const handleDelete = async () => {
        if (!deleteId) return

        try {
            setDeleteLoading(true)
            const token = localStorage.getItem('maximtrip_token') || sessionStorage.getItem('maximtrip_token')

            if (!token) {
                toast.error('Authentication required')
                return
            }

            await AxiosInstance.delete(`/airlines/${deleteId}`, {
                headers: { Authorization: `Bearer ${token}` },
            })

            toast.success('Airline deleted successfully')
            refetch() // Use refetch instead of page reload
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Delete failed')
        } finally {
            setDeleteLoading(false)
            setDeleteId(null)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
            {/* Header Section */}
            <div className="mb-6 rounded-lg bg-white p-4 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Airline List</h1>
                        <p className="mt-1 text-sm text-gray-600">Manage airline information and logos</p>
                    </div>

                    <Link to="/add-airline" className="w-full sm:w-auto">
                        <Button className="w-full sm:w-auto">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Airline
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Main Content */}
            <div className="rounded-lg bg-white shadow-sm">
                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full min-w-[800px]">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">#</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Logo</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Airline Details</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Code</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                // Loading Skeleton
                                [...Array(5)].map((_, idx) => (
                                    <tr key={idx} className="animate-pulse">
                                        <td className="px-4 py-4">
                                            <div className="h-4 w-6 rounded bg-gray-200"></div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="mx-auto h-12 w-12 rounded-full bg-gray-200"></div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="h-4 w-32 rounded bg-gray-200"></div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="h-4 w-16 rounded bg-gray-200"></div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex gap-2">
                                                <div className="h-8 w-16 rounded bg-gray-200"></div>
                                                <div className="h-8 w-16 rounded bg-gray-200"></div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : airlines.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-500">
                                            <Plane className="h-12 w-12 opacity-20" />
                                            <p className="mt-2 text-sm">No airlines found</p>
                                            <p className="text-xs">Add your first airline to get started</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                airlines.map((airline, idx) => (
                                    <tr key={airline._id} className="hover:bg-gray-50">
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <span className="text-sm font-medium text-gray-600">{idx + 1}</span>
                                        </td>
                                        <td className="px-4 py-4">
                                            {airline.logo ? (
                                                <div className="flex items-center justify-center">
                                                    <div className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-gray-200 bg-white p-1">
                                                        <img
                                                            src={`${baseURL}/${airline.logo}`}
                                                            alt={airline.name}
                                                            className="h-full w-full object-contain"
                                                            onError={(e) => {
                                                                e.target.src = ''
                                                                e.target.style.display = 'none'
                                                                e.target.parentElement.innerHTML =
                                                                    '<div class="flex h-full w-full items-center justify-center"><Plane class="h-6 w-6 text-gray-400" /></div>'
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center">
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                                                        <Plane className="h-6 w-6 text-gray-400" />
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="font-medium text-gray-900 capitalize">{airline.name}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800 uppercase">
                                                {airline.code}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center space-x-2">
                                                <Link to={`/edit-airline/${airline._id}`}>
                                                    <Button variant="outline" size="sm" className="h-8">
                                                        <Edit className="h-3 w-3" />
                                                        <span className="ml-1 hidden sm:inline">Edit</span>
                                                    </Button>
                                                </Link>
                                                <Button variant="destructive" size="sm" className="h-8" onClick={() => confirmDelete(airline._id)}>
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
                        // Loading Skeleton for Mobile
                        <div className="space-y-3 p-4">
                            {[...Array(3)].map((_, idx) => (
                                <div key={idx} className="animate-pulse rounded-lg border border-gray-200 p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="h-12 w-12 rounded-full bg-gray-200"></div>
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 w-32 rounded bg-gray-200"></div>
                                            <div className="h-3 w-16 rounded bg-gray-200"></div>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex gap-2">
                                        <div className="h-8 flex-1 rounded bg-gray-200"></div>
                                        <div className="h-8 flex-1 rounded bg-gray-200"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : airlines.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                            <Plane className="h-16 w-16 opacity-20" />
                            <p className="mt-2 text-sm">No airlines found</p>
                            <p className="text-xs">Add your first airline to get started</p>
                        </div>
                    ) : (
                        <div className="space-y-3 p-4">
                            {airlines.map((airline, idx) => (
                                <div key={airline._id} className="rounded-lg border border-gray-200 p-4 shadow-sm">
                                    {/* Header */}
                                    <div className="flex items-start gap-3">
                                        {airline.logo ? (
                                            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full border-2 border-gray-200 bg-white p-1">
                                                <img src={`${baseURL}/${airline.logo}`} alt={airline.name} className="h-full w-full object-contain" />
                                            </div>
                                        ) : (
                                            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-gray-100">
                                                <Plane className="h-7 w-7 text-gray-400" />
                                            </div>
                                        )}

                                        <div className="flex-1">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 capitalize">{airline.name}</h3>
                                                    <p className="text-xs text-gray-500">ID: {idx + 1}</p>
                                                </div>
                                                <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800 uppercase">{airline.code}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-4 flex gap-2">
                                        <Link to={`/edit-airline/${airline._id}`} className="flex-1">
                                            <Button variant="outline" className="w-full">
                                                <Edit className="mr-2 h-4 w-4" />
                                                Edit
                                            </Button>
                                        </Link>
                                        <Button variant="destructive" className="flex-1" onClick={() => confirmDelete(airline._id)}>
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Info Footer */}
                {airlines.length > 0 && (
                    <div className="border-t border-gray-200 p-4">
                        <p className="text-center text-sm text-gray-600">
                            Showing <span className="font-medium">{airlines.length}</span> airlines
                        </p>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Airline</DialogTitle>
                        <DialogDescription>This action cannot be undone. This will permanently delete the airline from the database.</DialogDescription>
                    </DialogHeader>

                    {deleteId && airlines.find((a) => a._id === deleteId) && (
                        <div className="rounded-lg bg-red-50 p-4">
                            <div className="flex items-center">
                                {airlines.find((a) => a._id === deleteId)?.logo ? (
                                    <div className="mr-3 h-10 w-10 overflow-hidden rounded-full border-2 border-red-200 bg-white p-1">
                                        <img
                                            src={`${baseURL}/${airlines.find((a) => a._id === deleteId)?.logo}`}
                                            alt={airlines.find((a) => a._id === deleteId)?.name}
                                            className="h-full w-full object-contain"
                                        />
                                    </div>
                                ) : (
                                    <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                                        <Plane className="h-5 w-5 text-red-600" />
                                    </div>
                                )}
                                <div>
                                    <p className="font-semibold text-red-800 capitalize">{airlines.find((a) => a._id === deleteId)?.name}</p>
                                    <p className="text-sm text-red-600">Code: {airlines.find((a) => a._id === deleteId)?.code}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="sm:justify-start">
                        <DialogClose asChild>
                            <Button type="button" variant="outline" disabled={deleteLoading}>
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="button" variant="destructive" onClick={handleDelete} className="ml-2" disabled={deleteLoading}>
                            {deleteLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                'Delete Airline'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

// for responsive

// import axios from 'axios'
// import { Link } from 'react-router-dom'
// import { toast } from 'sonner'

// import { Button } from '@/components/ui/button'
// import useAirlines from '@/hooks/useAirlines'
// import { AxiosInstance } from '@/utils/api'

// export default function AirlineList() {
//     const { airlines, loading, refetch } = useAirlines()

//     const baseURL = AxiosInstance.defaults.baseURL.replace('/api', '')
//     // console.log(baseURL)

//     const handleDelete = async (id) => {
//         try {
//             const token = localStorage.getItem('maximtrip_token') || sessionStorage.getItem('maximtrip_token')

//             if (!token) {
//                 toast.error('Authentication required')
//                 return
//             }

//             await AxiosInstance.delete(`/airlines/${id}`, {
//                 headers: { Authorization: `Bearer ${token}` },
//             })

//             toast.success('Airline deleted successfully')

//             // Refresh the whole page after 1 second
//             setTimeout(() => {
//                 window.location.reload()
//             }, 1000)
//         } catch (error) {
//             toast.error(error?.response?.data?.message || 'Delete failed')
//         }
//     }

//     return (
//         <div className="p-4">
//             <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
//                 <div className="flex items-center justify-between">
//                     <h1 className="text-2xl font-bold">Airline List</h1>
//                     <Link to="/add-airline">
//                         <Button>Add Airline</Button>
//                     </Link>
//                 </div>

//                 <div className="overflow-x-auto border shadow-md">
//                     <table className="border-base-300 table w-full table-fixed border">
//                         <thead className="bg-gray-200">
//                             <tr>
//                                 <th className="border-y border-gray-300 text-center text-sm font-bold text-black">#</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Logo</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Name</th>
//                                 <th className="border-x border-y border-gray-300 text-center text-sm font-bold text-black">Code</th>
//                                 <th className="border-y border-gray-300 text-center text-sm font-bold text-black">Actions</th>
//                             </tr>
//                         </thead>

//                         <tbody>
//                             {!loading && !airlines.length && (
//                                 <tr>
//                                     <td colSpan={5} className="border text-center text-xs">
//                                         No airline found.
//                                     </td>
//                                 </tr>
//                             )}

//                             {loading
//                                 ? [...Array(5)].map((_, idx) => (
//                                       <tr key={idx} className="animate-pulse">
//                                           <td className="border text-center">
//                                               <div className="mx-auto h-4 w-6 bg-gray-200" />
//                                           </td>
//                                           <td className="border text-center">
//                                               <div className="mx-auto h-10 w-10 rounded bg-gray-200" />
//                                           </td>
//                                           <td className="border text-center">
//                                               <div className="mx-auto h-4 w-24 bg-gray-200" />
//                                           </td>
//                                           <td className="border text-center">
//                                               <div className="mx-auto h-4 w-16 bg-gray-200" />
//                                           </td>
//                                           <td className="border text-center">
//                                               <div className="mx-auto h-4 w-20 bg-gray-200" />
//                                           </td>
//                                       </tr>
//                                   ))
//                                 : airlines.map((airline, idx) => (
//                                       <tr key={airline._id} className="cursor-pointer text-sm hover:bg-gray-100">
//                                           <td className="border text-center">{idx + 1}</td>

//                                           {/* Logo */}
//                                           <td className="border text-center">
//                                               {airline.logo ? (
//                                                   <img src={`${baseURL}/${airline.logo}`} alt={airline.name} className="mx-auto h-10 w-10 rounded object-contain" />
//                                               ) : (
//                                                   '-'
//                                               )}
//                                           </td>

//                                           <td className="border text-center capitalize">{airline.name}</td>
//                                           <td className="border text-center uppercase">{airline.code}</td>

//                                           {/* Actions */}
//                                           <td className="space-x-2 border text-center">
//                                               <Link to={`/edit-airline/${airline._id}`}>
//                                                   <Button size="sm" variant="outline" className="bg-blue-500 px-6 py-4 text-white hover:bg-blue-600">
//                                                       Edit
//                                                   </Button>
//                                               </Link>
//                                               <Button size="sm" variant="destructive" onClick={() => handleDelete(airline._id)} className="bg-main px-4 hover:bg-red-700">
//                                                   Delete
//                                               </Button>
//                                           </td>
//                                       </tr>
//                                   ))}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>
//         </div>
//     )
// }
