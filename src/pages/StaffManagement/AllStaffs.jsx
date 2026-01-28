import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import useUsers from '../../hooks/useUsers'
import { AxiosInstance } from '../../utils/api'

export default function AllStaffs() {
    const { users, refetchUsers, loading } = useUsers()
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [deleteId, setDeleteId] = useState(null)

    const confirmDeleteSingle = (id) => {
        setDeleteId(id)
        setConfirmOpen(true)
    }

    const handleDeleteConfirmed = async () => {
        try {
            await AxiosInstance.delete(`/users/${deleteId}`)
            toast.success('User deleted')
            await refetchUsers()
        } catch (error) {
            toast.error(error?.message || 'Failed to delete user')
        } finally {
            setConfirmOpen(false)
            setDeleteId(null)
        }
    }

    // 🔎 Filter users based on search input
    const filteredUsers = useMemo(() => {
        if (!search.trim()) return users
        const query = search.toLowerCase()
        return users.filter(
            (user) =>
                user?.fullName?.toLowerCase().includes(query) ||
                user?.email?.toLowerCase().includes(query) ||
                user?.loginId?.toLowerCase().includes(query) ||
                user?.mobile?.toLowerCase().includes(query) ||
                String(user?.userId).toLowerCase().includes(query)
        )
    }, [users, search])

    return (
        <div className="p-3 md:p-4">
            <div className="w-full space-y-6 rounded bg-white px-4 py-4 shadow-xl md:space-y-8 md:px-8 md:py-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <h1 className="text-xl font-bold md:text-2xl">Staff List</h1>
                    <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
                        <Input type="text" placeholder="Search user..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full md:w-64" />
                        <Link to="/add-new-staff" className="w-full md:w-auto">
                            <Button className="w-full">Add New Staff</Button>
                        </Link>
                    </div>
                </div>

                {/* Confirm delete modal */}
                {confirmOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
                        <div className="mx-4 w-full max-w-md rounded-lg bg-white p-4 text-center shadow-lg md:p-6">
                            <h2 className="mb-3 text-lg font-bold md:mb-4">Are you sure?</h2>
                            <p className="mb-4 text-sm text-gray-600 md:mb-6 md:text-base">This action will permanently delete this user.</p>
                            <div className="flex flex-col gap-3 md:flex-row md:justify-center md:gap-4">
                                <Button onClick={() => setConfirmOpen(false)} className="w-full md:w-auto">
                                    Cancel
                                </Button>
                                <Button onClick={handleDeleteConfirmed} className="w-full md:w-auto">
                                    Confirm Delete
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto border shadow-md md:block">
                    <table className="w-full border">
                        <thead className="bg-gray-200">
                            <tr>
                                <th className="w-1/12 border-y border-gray-300 px-4 py-2 text-center text-sm text-black">#</th>
                                <th className="w-2/12 border-x border-y border-gray-300 px-4 py-2 text-center text-sm text-black">User ID</th>
                                <th className="w-2/12 border-x border-y border-gray-300 px-4 py-2 text-center text-sm text-black">Name</th>
                                <th className="w-2/12 border-x border-y border-gray-300 px-4 py-2 text-center text-sm text-black">Email</th>
                                <th className="w-2/12 border-x border-y border-gray-300 px-4 py-2 text-center text-sm text-black">Mobile</th>
                                <th className="w-2/12 border-x border-y border-gray-300 px-4 py-2 text-center text-sm text-black">LoginId</th>
                                <th className="w-1/12 border-y border-gray-300 px-4 py-2 text-center text-sm text-black">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading
                                ? [...Array(5)].map((_, idx) => (
                                      <tr key={idx} className="animate-pulse">
                                          <td className="border-base-300 border text-center">
                                              <div className="mx-auto h-4 w-6 rounded bg-gray-200"></div>
                                          </td>
                                          <td className="border-base-300 border text-center">
                                              <div className="mx-auto h-4 w-24 rounded bg-gray-200"></div>
                                          </td>
                                          <td className="border-base-300 border text-center">
                                              <div className="mx-auto h-4 w-16 rounded bg-gray-200"></div>
                                          </td>
                                          <td className="border-base-300 border text-center">
                                              <div className="mx-auto h-4 w-16 rounded bg-gray-200"></div>
                                          </td>
                                          <td className="border-base-300 border text-center">
                                              <div className="mx-auto h-4 w-16 rounded bg-gray-200"></div>
                                          </td>
                                          <td className="border-base-300 border text-center">
                                              <div className="mx-auto h-4 w-16 rounded bg-gray-200"></div>
                                          </td>
                                          <td className="border-base-300 border text-center">
                                              <div className="mx-auto h-8 w-16 rounded bg-gray-200"></div>
                                          </td>
                                      </tr>
                                  ))
                                : filteredUsers.map((user, idx) => (
                                      <tr className="cursor-pointer text-sm hover:bg-gray-100" key={user?._id}>
                                          <td className="border-base-300 border px-4 py-2 text-center text-sm">{idx + 1}</td>
                                          <td className="border-base-300 border px-4 py-2 text-center text-sm">{user?.userId}</td>
                                          <td className="border-base-300 border px-4 py-2 text-center text-sm capitalize">{user?.fullName}</td>
                                          <td className="border-base-300 border px-4 py-2 text-center text-sm">{user?.email}</td>
                                          <td className="border-base-300 border px-4 py-2 text-center text-sm">{user?.mobile}</td>
                                          <td className="border-base-300 border px-4 py-2 text-center text-sm">{user?.loginId}</td>
                                          <td className="border-base-300 flex gap-2 border px-4 py-2 text-center text-sm">
                                              <Link
                                                  to={`/edit-staff/${user._id}`}
                                                  className="inline-block rounded border bg-blue-400 px-4 py-2 text-white capitalize hover:bg-blue-500"
                                              >
                                                  Edit
                                              </Link>
                                              <Button onClick={() => confirmDeleteSingle(user._id)} className="px-4 py-2">
                                                  Delete
                                              </Button>
                                          </td>
                                      </tr>
                                  ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden">
                    {loading
                        ? [...Array(5)].map((_, idx) => (
                              <div key={idx} className="mb-3 animate-pulse rounded-lg border p-4">
                                  <div className="space-y-2">
                                      <div className="h-4 w-1/4 rounded bg-gray-200"></div>
                                      <div className="h-4 w-3/4 rounded bg-gray-200"></div>
                                      <div className="h-4 w-1/2 rounded bg-gray-200"></div>
                                  </div>
                              </div>
                          ))
                        : filteredUsers.map((user, idx) => (
                              <div key={user?._id} className="mb-3 rounded-lg border bg-white p-4 shadow-sm">
                                  <div className="space-y-3">
                                      <div className="flex justify-between">
                                          <span className="text-sm font-semibold text-gray-700">#{idx + 1}</span>
                                          <span className="text-sm font-medium text-gray-900">{user?.userId}</span>
                                      </div>

                                      <div>
                                          <div className="text-xs font-medium text-gray-500">Name</div>
                                          <div className="text-sm font-medium text-gray-900 capitalize">{user?.fullName}</div>
                                      </div>

                                      <div className="grid grid-cols-2 gap-3">
                                          <div>
                                              <div className="text-xs font-medium text-gray-500">Email</div>
                                              <div className="text-sm text-gray-900">{user?.email}</div>
                                          </div>
                                          <div>
                                              <div className="text-xs font-medium text-gray-500">Mobile</div>
                                              <div className="text-sm text-gray-900">{user?.mobile}</div>
                                          </div>
                                      </div>

                                      <div>
                                          <div className="text-xs font-medium text-gray-500">Login ID</div>
                                          <div className="text-sm text-gray-900">{user?.loginId}</div>
                                      </div>

                                      <div className="flex gap-2 pt-2">
                                          <Link
                                              to={`/edit-staff/${user._id}`}
                                              className="flex flex-1 items-center justify-center gap-1 rounded border bg-blue-400 px-3 py-2 text-sm text-white hover:bg-blue-500"
                                          >
                                              <Pencil size={14} />
                                              <span>Edit</span>
                                          </Link>
                                          <Button onClick={() => confirmDeleteSingle(user._id)} className="flex flex-1 items-center justify-center gap-1" variant="destructive">
                                              <Trash2 size={14} />
                                              <span>Delete</span>
                                          </Button>
                                      </div>
                                  </div>
                              </div>
                          ))}
                </div>
            </div>
        </div>
    )
}

// for responsive

// import { Link } from "react-router-dom"
// import useUsers from "../../hooks/useUsers"
// import { useState, useMemo } from "react"
// import { toast } from "sonner"
// import { AxiosInstance } from "../../utils/api"
// import { Input } from "@/components/ui/input"
// import { Button } from "@/components/ui/button"

// export default function AllStaffs() {
//     const { users, refetchUsers, loading } = useUsers()
//     const [confirmOpen, setConfirmOpen] = useState(false)
//     const [search, setSearch] = useState("")
//     const [deleteId, setDeleteId] = useState(null)

//     const confirmDeleteSingle = (id) => {
//         setDeleteId(id)
//         setConfirmOpen(true)
//     }

//     const handleDeleteConfirmed = async () => {
//         try {
//             await AxiosInstance.delete(`/users/${deleteId}`)
//             toast.success("User deleted")
//             await refetchUsers()
//         } catch (error) {
//             toast.error(error?.message || "Failed to delete user")
//         } finally {
//             setConfirmOpen(false)
//             setDeleteId(null)
//         }
//     }

//     // 🔎 Filter users based on search input
//     const filteredUsers = useMemo(() => {
//         if (!search.trim()) return users
//         const query = search.toLowerCase()
//         return users.filter(
//             (user) =>
//                 user?.fullName?.toLowerCase().includes(query) ||
//                 user?.email?.toLowerCase().includes(query) ||
//                 user?.loginId?.toLowerCase().includes(query) ||
//                 user?.mobile?.toLowerCase().includes(query) ||
//                 String(user?.userId).toLowerCase().includes(query),
//         )
//     }, [users, search])

//     return (
//         <div className="p-4">
//             <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
//                 <div className="flex items-center justify-between">
//                     <h1 className="text-2xl font-bold">Staff List</h1>
//                     <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
//                         <Input
//                             type="text"
//                             placeholder="Search user..."
//                             value={search}
//                             onChange={(e) => setSearch(e.target.value)}
//                             className="md:w-64"
//                         />
//                         <Link to="/add-new-staff">
//                             <Button>Add New Staff</Button>
//                         </Link>
//                     </div>
//                 </div>

//                 {/* Confirm delete modal */}
//                 {confirmOpen && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
//                         <div className="w-96 rounded-lg bg-white p-6 text-center shadow-lg">
//                             <h2 className="mb-4 text-lg font-bold">Are you sure?</h2>
//                             <p className="mb-6 text-gray-600">
//                                 This action will permanently delete this user.
//                             </p>
//                             <div className="flex justify-center gap-4">
//                                 <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
//                                 <Button onClick={handleDeleteConfirmed}>Confirm Delete</Button>
//                             </div>
//                         </div>
//                     </div>
//                 )}

//                 <div className="overflow-x-auto border  shadow-md">
//                     <table className="border-base-300 table w-full border">
//                         <thead className="bg-gray-200">
//                             <tr>
//                                 <th className="w-1/12 border-y border-gray-300 text-center text-black">#</th>
//                                 <th className="w-2/12 border-x border-y border-gray-300 text-center text-black">
//                                     User ID
//                                 </th>
//                                 <th className="w-2/12 border-x border-y border-gray-300 text-center text-black">
//                                     Name
//                                 </th>
//                                 <th className="w-2/12 border-x border-y border-gray-300 text-center text-black">
//                                     Email
//                                 </th>
//                                 <th className="w-2/12 border-x border-y border-gray-300 text-center text-black">
//                                     Mobile
//                                 </th>
//                                 <th className="w-2/12 border-x border-y border-gray-300 text-center text-black">
//                                     LoginId
//                                 </th>
//                                 <th className="w-1/12 border-y border-gray-300 text-center text-black">
//                                     Action
//                                 </th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {loading
//                                 ? [...Array(5)].map((_, idx) => (
//                                       <tr key={idx} className="animate-pulse">
//                                           <td className="border-base-300 border text-center">
//                                               <div className="mx-auto h-4 w-6 rounded bg-gray-200"></div>
//                                           </td>
//                                           <td className="border-base-300 border text-center">
//                                               <div className="mx-auto h-4 w-24 rounded bg-gray-200"></div>
//                                           </td>
//                                           <td className="border-base-300 border text-center">
//                                               <div className="mx-auto h-4 w-16 rounded bg-gray-200"></div>
//                                           </td>
//                                       </tr>
//                                   ))
//                                 : filteredUsers.map((user, idx) => (
//                                       <tr
//                                           className="cursor-pointer text-sm hover:bg-gray-100"
//                                           key={user?._id}
//                                       >
//                                           <td className="border-base-300 border text-center text-sm">
//                                               {idx + 1}
//                                           </td>
//                                           <td className="border-base-300 border text-center text-sm">
//                                               {user?.userId}
//                                           </td>
//                                           <td className="border-base-300 border text-center text-sm capitalize">
//                                               {user?.fullName}
//                                           </td>
//                                           <td className="border-base-300 border text-center text-sm">
//                                               {user?.email}
//                                           </td>
//                                           <td className="border-base-300 border text-center text-sm">
//                                               {user?.mobile}
//                                           </td>
//                                           <td className="border-base-300 border text-center text-sm">
//                                               {user?.loginId}
//                                           </td>
//                                           <td className="border-base-300 flex gap-2 border text-center text-sm">
//                                               <Link
//                                                   to={`/edit-staff/${user._id}`}
//                                                   className="inline-block flex-1 rounded border px-4 py-2 capitalize bg-blue-400 hover:bg-blue-500 text-white"
//                                               >
//                                                   edit
//                                               </Link>
//                                               <Button onClick={() => confirmDeleteSingle(user._id)}>
//                                                   delete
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
