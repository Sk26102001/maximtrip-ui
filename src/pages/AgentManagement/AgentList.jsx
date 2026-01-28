import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, ChevronDown, CreditCard, Eye, FileText, Key, Mail, MoreVertical, Phone, Receipt, Trash2, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

import { AxiosInstance } from '../../utils/api'

export default function AgentList() {
    const [users, setUsers] = useState([])
    const [usersCount, setUsersCount] = useState(0)
    const [loading, setLoading] = useState(false)
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [selectedAgent, setSelectedAgent] = useState(null)

    const fetchAgent = async () => {
        try {
            setLoading(true)
            const res = await AxiosInstance.get('/agents')
            console.log(res)
            setUsers(res.agents)
            setUsersCount(res.agentCount)
        } catch (error) {
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchAgent()
    }, [])

    const handleDeleteConfirmed = async (deleteId) => {
        try {
            await AxiosInstance.delete(`/agents/${deleteId}`)
            toast.success('User deleted')
            await fetchAgent()
        } catch (error) {
            toast.error(error?.message || 'Failed to delete user')
        }
    }

    const handleChangePassword = async (e, a) => {
        e.preventDefault()
        const id = a._id
        const changePasswordData = new FormData(e.target)
        const data = Object.fromEntries(changePasswordData)
        try {
            await AxiosInstance.patch(`/agents/${id}`, data)
            setOpen(false)
            toast.success('Staff password updated successfully')
        } catch (error) {
            toast.error(error?.message || 'Failed to change password')
        }
    }

    const filteredUsers = useMemo(() => {
        if (!search.trim()) return users
        const query = search.toLowerCase()
        return users.filter(
            (user) =>
                user?.agentName?.toLowerCase().includes(query) ||
                user?.loginId?.toLowerCase().includes(query) ||
                user?.contactMobile?.toLowerCase().includes(query) ||
                String(user?.userId).toLowerCase().includes(query)
        )
    }, [users, search])
    return (
        <div className="p-3 md:p-4">
            <div className="w-full space-y-6 rounded bg-white px-4 py-4 shadow-xl md:space-y-8 md:px-8 md:py-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <h1 className="text-xl font-bold md:text-2xl">Agent/User List</h1>
                    <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
                        <Input type="text" placeholder="Search user..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full md:w-64" />
                        <Link to="/add-new-agent" className="w-full md:w-auto">
                            <Button className="w-full">Add New User/Agent</Button>
                        </Link>
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto border shadow-md md:block">
                    <table className="w-full border">
                        <thead className="bg-gray-200">
                            <tr className="text-sm font-medium">
                                <th className="border-y border-gray-300 px-4 py-2 text-center text-black">ID</th>
                                <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Agent Name</th>
                                <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Outstanding</th>
                                <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Invoice</th>
                                <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Payment Receipt</th>
                                <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Payment Day</th>
                                <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Status</th>
                                <th className="border-y border-gray-300 px-4 py-2 text-center text-black">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!usersCount && (
                                <tr>
                                    <td colSpan="8" className="border-base-300 border py-4 text-center text-sm">
                                        No agent found
                                    </td>
                                </tr>
                            )}
                            {filteredUsers?.map((a, i) => (
                                <tr key={a._id} className="hover:bg-gray-100">
                                    <td className="border-base-300 border text-center text-sm">{a.agentCode}</td>
                                    <td className="border-base-300 border text-center text-sm uppercase">{a.agentName}</td>
                                    <td className="border-base-300 border text-center text-sm uppercase">{a.outstanding}</td>
                                    <td className="border-base-300 border text-center text-sm">
                                        <Link
                                            to={`/agent/invoice/${a._id}`}
                                            className="inline-block font-medium text-blue-600 underline transition-transform duration-200 hover:scale-110"
                                        >
                                            View
                                        </Link>
                                    </td>
                                    <td className="border-base-300 border text-center text-sm">
                                        <Link
                                            to={`/agent/receipt/${a._id}`}
                                            className="inline-block font-medium text-blue-600 underline transition-transform duration-200 hover:scale-110"
                                        >
                                            View
                                        </Link>
                                    </td>
                                    <td className="border-base-300 border text-center text-sm capitalize">{a.paymentTerms}</td>
                                    <td className="border-base-300 border text-center text-sm capitalize">{a.status}</td>
                                    <td className="border-base-300 flex justify-center gap-2 border px-4 py-2 text-center">
                                        <DropDownMenu title="Action" color="blue">
                                            <ul className="grid gap-1">
                                                <li>
                                                    <Link to={`/agent-detail/${a._id}`} className="inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
                                                        View Details
                                                    </Link>
                                                </li>
                                                <li>
                                                    <Dialog key={a._id} open={open} onOpenChange={setOpen}>
                                                        <DialogTrigger asChild>
                                                            <Button className="w-full">Change Password</Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <form className="space-y-4" onSubmit={(e) => handleChangePassword(e, a)}>
                                                                <DialogHeader>
                                                                    <DialogTitle>Change Password of {a.agentName}</DialogTitle>
                                                                </DialogHeader>
                                                                <div className="grid gap-2">
                                                                    <Input type="password" name="password" placeholder="New Password" className="w-full" required />
                                                                    <Input type="password" name="confirmPassword" placeholder="Confirm Password" className="w-full" required />
                                                                </div>
                                                                <DialogFooter className="sm:justify-start">
                                                                    <Button type="submit">Change Password</Button>
                                                                    <DialogClose asChild>
                                                                        <Button type="button">Cancel</Button>
                                                                    </DialogClose>
                                                                </DialogFooter>
                                                            </form>
                                                        </DialogContent>
                                                    </Dialog>
                                                </li>
                                                <li>
                                                    <Dialog>
                                                        <DialogTrigger asChild>
                                                            <Button className="w-full">Delete</Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle>Are you sure want to delete Agent {a.agentName}?</DialogTitle>
                                                            </DialogHeader>
                                                            <DialogFooter className="sm:justify-start">
                                                                <DialogClose asChild>
                                                                    <Button onClick={() => handleDeleteConfirmed(a._id)}>Confirm Delete</Button>
                                                                </DialogClose>
                                                                <DialogClose asChild>
                                                                    <Button>Cancel</Button>
                                                                </DialogClose>
                                                            </DialogFooter>
                                                        </DialogContent>
                                                    </Dialog>
                                                </li>
                                            </ul>
                                        </DropDownMenu>
                                        <DropDownMenu title="Finance" color="cyan">
                                            <li>
                                                <Link to={`deposit-amount/${a._id}`} className="mb-1 inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
                                                    Payment Deposit
                                                </Link>
                                            </li>
                                            <li>
                                                <Link to={`deduct-amount/${a._id}`} className="mb-1 inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
                                                    Deduct Amount
                                                </Link>
                                            </li>
                                            <li>
                                                <Link to={`account-statement/${a._id}`} className="mb-1 inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
                                                    Account Statement
                                                </Link>
                                            </li>
                                        </DropDownMenu>
                                        <div>
                                            <button
                                                className="cursor-pointer rounded bg-green-500 px-2 py-1 font-semibold text-white hover:bg-green-600"
                                                onClick={() => setSelectedAgent(a)}
                                            >
                                                View Contact Details
                                            </button>
                                            {selectedAgent && (
                                                <dialog open className="modal">
                                                    <div className="modal-box max-w-2xl border border-black p-6">
                                                        <button
                                                            onClick={() => setSelectedAgent(null)}
                                                            className="absolute top-3 right-3 rounded bg-red-600 px-2 text-white hover:bg-red-700"
                                                        >
                                                            ✕
                                                        </button>
                                                        <h3 className="mb-5 text-lg font-bold text-black">Contact Information</h3>
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full border border-black text-sm">
                                                                <thead>
                                                                    <tr>
                                                                        <th className="border px-3 py-2">Person Name</th>
                                                                        <th className="border px-3 py-2">Person Email</th>
                                                                        <th className="border px-3 py-2">Person Contact</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    <tr>
                                                                        <td className="border px-3 py-2 text-center">{selectedAgent.agentName || '-'}</td>
                                                                        <td className="border px-3 py-2 text-center">{selectedAgent.companyEmail || '-'}</td>
                                                                        <td className="border px-3 py-2 text-center">{selectedAgent.companyMobile || '-'}</td>
                                                                    </tr>
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                </dialog>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden">
                    {!usersCount ? (
                        <div className="rounded-lg border border-gray-300 p-6 text-center">
                            <p className="text-gray-600">No agent found</p>
                        </div>
                    ) : (
                        filteredUsers?.map((a, i) => (
                            <div key={a._id} className="mb-4 rounded-lg border bg-white p-4 shadow-sm">
                                <div className="space-y-4">
                                    <div className="flex justify-between">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Agent Code</div>
                                            <div className="text-sm font-bold text-gray-900">{a.agentCode}</div>
                                        </div>
                                        <div className="rounded bg-gray-100 px-2 py-1">
                                            <span className={`text-xs font-medium ${a.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>{a.status}</span>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Agent Name</div>
                                        <div className="text-sm font-semibold text-gray-900 uppercase">{a.agentName}</div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Outstanding</div>
                                            <div className="text-sm font-medium text-gray-900 uppercase">{a.outstanding}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Payment Terms</div>
                                            <div className="text-sm text-gray-900 capitalize">{a.paymentTerms}</div>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Link
                                            to={`/agent/invoice/${a._id}`}
                                            className="flex flex-1 items-center justify-center gap-1 rounded border border-blue-500 bg-blue-50 px-3 py-2 text-blue-600 hover:bg-blue-100"
                                        >
                                            <FileText size={14} />
                                            <span className="text-xs">Invoice</span>
                                        </Link>
                                        <Link
                                            to={`/agent/receipt/${a._id}`}
                                            className="flex flex-1 items-center justify-center gap-1 rounded border border-green-500 bg-green-50 px-3 py-2 text-green-600 hover:bg-green-100"
                                        >
                                            <Receipt size={14} />
                                            <span className="text-xs">Receipt</span>
                                        </Link>
                                    </div>

                                    <div className="border-t pt-3">
                                        <div className="mb-2 text-xs font-medium text-gray-500">Quick Actions</div>
                                        <div className="flex flex-col gap-2">
                                            <button
                                                onClick={() => setSelectedAgent(a)}
                                                className="flex items-center justify-center gap-2 rounded border border-green-500 bg-green-50 px-3 py-2 text-green-600 hover:bg-green-100"
                                            >
                                                <Eye size={14} />
                                                <span className="text-sm">View Contact Details</span>
                                            </button>

                                            <div className="grid grid-cols-2 gap-2">
                                                <Link
                                                    to={`/agent-detail/${a._id}`}
                                                    className="flex items-center justify-center gap-1 rounded border border-blue-500 bg-blue-50 px-2 py-2 text-blue-600 hover:bg-blue-100"
                                                >
                                                    <User size={14} />
                                                    <span className="text-xs">Details</span>
                                                </Link>

                                                <Dialog key={a._id} open={open} onOpenChange={setOpen}>
                                                    <DialogTrigger asChild>
                                                        <button className="flex items-center justify-center gap-1 rounded border border-amber-500 bg-amber-50 px-2 py-2 text-amber-600 hover:bg-amber-100">
                                                            <Key size={14} />
                                                            <span className="text-xs">Password</span>
                                                        </button>
                                                    </DialogTrigger>
                                                    <DialogContent>
                                                        <form className="space-y-4" onSubmit={(e) => handleChangePassword(e, a)}>
                                                            <DialogHeader>
                                                                <DialogTitle>Change Password of {a.agentName}</DialogTitle>
                                                            </DialogHeader>
                                                            <div className="grid gap-2">
                                                                <Input type="password" name="password" placeholder="New Password" className="w-full" required />
                                                                <Input type="password" name="confirmPassword" placeholder="Confirm Password" className="w-full" required />
                                                            </div>
                                                            <DialogFooter className="sm:justify-start">
                                                                <Button type="submit">Change Password</Button>
                                                                <DialogClose asChild>
                                                                    <Button type="button" variant="outline">
                                                                        Cancel
                                                                    </Button>
                                                                </DialogClose>
                                                            </DialogFooter>
                                                        </form>
                                                    </DialogContent>
                                                </Dialog>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <Link
                                                    to={`deposit-amount/${a._id}`}
                                                    className="flex items-center justify-center gap-1 rounded border border-emerald-500 bg-emerald-50 px-2 py-2 text-emerald-600 hover:bg-emerald-100"
                                                >
                                                    <CreditCard size={14} />
                                                    <span className="text-xs">Deposit</span>
                                                </Link>

                                                <Link
                                                    to={`deduct-amount/${a._id}`}
                                                    className="flex items-center justify-center gap-1 rounded border border-purple-500 bg-purple-50 px-2 py-2 text-purple-600 hover:bg-purple-100"
                                                >
                                                    <CreditCard size={14} />
                                                    <span className="text-xs">Deduct</span>
                                                </Link>
                                            </div>

                                            <Link
                                                to={`account-statement/${a._id}`}
                                                className="flex items-center justify-center gap-1 rounded border border-indigo-500 bg-indigo-50 px-2 py-2 text-indigo-600 hover:bg-indigo-100"
                                            >
                                                <FileText size={14} />
                                                <span className="text-xs">Statement</span>
                                            </Link>

                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <button className="flex items-center justify-center gap-1 rounded border border-red-500 bg-red-50 px-2 py-2 text-red-600 hover:bg-red-100">
                                                        <Trash2 size={14} />
                                                        <span className="text-xs">Delete Agent</span>
                                                    </button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogHeader>
                                                        <DialogTitle>Are you sure want to delete Agent {a.agentName}?</DialogTitle>
                                                    </DialogHeader>
                                                    <DialogFooter className="sm:justify-start">
                                                        <DialogClose asChild>
                                                            <Button onClick={() => handleDeleteConfirmed(a._id)}>Confirm Delete</Button>
                                                        </DialogClose>
                                                        <DialogClose asChild>
                                                            <Button variant="outline">Cancel</Button>
                                                        </DialogClose>
                                                    </DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Contact Details Modal - Mobile Optimized */}
            {selectedAgent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 md:hidden">
                    <div className="mx-4 w-full max-w-md rounded-lg bg-white p-4 shadow-xl">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h3 className="text-lg font-bold text-gray-800">Contact Information</h3>
                            <button onClick={() => setSelectedAgent(null)} className="rounded-full p-1 hover:bg-gray-100">
                                ✕
                            </button>
                        </div>
                        <div className="mt-4 space-y-4">
                            <div className="flex items-center gap-3">
                                <User className="text-gray-500" size={18} />
                                <div>
                                    <div className="text-xs text-gray-500">Person Name</div>
                                    <div className="text-sm font-medium">{selectedAgent.agentName || '-'}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail className="text-gray-500" size={18} />
                                <div>
                                    <div className="text-xs text-gray-500">Person Email</div>
                                    <div className="text-sm font-medium">{selectedAgent.companyEmail || '-'}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="text-gray-500" size={18} />
                                <div>
                                    <div className="text-xs text-gray-500">Person Contact</div>
                                    <div className="text-sm font-medium">{selectedAgent.companyMobile || '-'}</div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-6">
                            <Button onClick={() => setSelectedAgent(null)} className="w-full">
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

const colorMap = {
    blue: 'bg-blue-500 hover:bg-blue-600 text-white',
    cyan: 'bg-cyan-500 hover:bg-cyan-600 text-white',
    green: 'bg-green-500 hover:bg-green-600 text-white',
}

function DropDownMenu({ title, children, color }) {
    const [position, setPosition] = useState('dropdown-bottom')
    const dropdownRef = useRef(null)

    useEffect(() => {
        if (!open || !dropdownRef.current) return

        const rect = dropdownRef.current.getBoundingClientRect()
        const spaceBelow = window.innerHeight - rect.bottom
        const spaceAbove = rect.top

        if (spaceBelow < 200 && spaceAbove > spaceBelow) {
            setPosition('dropdown-top')
        } else {
            setPosition('dropdown-bottom')
        }
    }, [])
    return (
        <>
            <div ref={dropdownRef} className={`dropdown ${position} dropdown-end`} key={title}>
                <div tabIndex={0} role="button" className={`flex items-center gap-1 rounded ${colorMap[color]} cursor-pointer px-2 py-1 font-semibold`}>
                    {title} <ChevronDown className="h-4 w-4" />
                </div>
                <ul tabIndex={0} className="dropdown-content rounded-box mt-2 w-52 border border-gray-300 bg-white p-4 text-left text-sm shadow-md">
                    {children}
                </ul>
            </div>
        </>
    )
}

// for responsive

// import { useEffect, useMemo, useRef, useState } from 'react'
// import { ChevronDown } from 'lucide-react'
// import { Link } from 'react-router-dom'
// import { toast } from 'sonner'

// import { Button } from '@/components/ui/button'
// import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
// import { Input } from '@/components/ui/input'

// import { AxiosInstance } from '../../utils/api'

// export default function AgentList() {
//     const [users, setUsers] = useState([])
//     const [usersCount, setUsersCount] = useState(0)
//     const [loading, setLoading] = useState(false)
//     const [open, setOpen] = useState(false)
//     const [search, setSearch] = useState('')
//     const [selectedAgent, setSelectedAgent] = useState(null)

//     const fetchAgent = async () => {
//         try {
//             setLoading(true)
//             const res = await AxiosInstance.get('/agents')
//             console.log(res)
//             setUsers(res.agents)
//             setUsersCount(res.agentCount)
//         } catch (error) {
//         } finally {
//             setLoading(false)
//         }
//     }
//     useEffect(() => {
//         fetchAgent()
//     }, [])

//     const handleDeleteConfirmed = async (deleteId) => {
//         try {
//             await AxiosInstance.delete(`/agents/${deleteId}`)
//             toast.success('User deleted')
//             await fetchAgent()
//         } catch (error) {
//             toast.error(error?.message || 'Failed to delete user')
//         }
//     }

//     const handleChangePassword = async (e, a) => {
//         e.preventDefault()
//         const id = a._id
//         const changePasswordData = new FormData(e.target)
//         const data = Object.fromEntries(changePasswordData)
//         try {
//             await AxiosInstance.patch(`/agents/${id}`, data)
//             setOpen(false)
//             toast.success('Staff password updated successfully')
//         } catch (error) {
//             toast.error(error?.message || 'Failed to change password')
//         }
//     }

//     const filteredUsers = useMemo(() => {
//         if (!search.trim()) return users
//         const query = search.toLowerCase()
//         return users.filter(
//             (user) =>
//                 user?.agentName?.toLowerCase().includes(query) ||
//                 user?.loginId?.toLowerCase().includes(query) ||
//                 user?.contactMobile?.toLowerCase().includes(query) ||
//                 String(user?.userId).toLowerCase().includes(query)
//         )
//     }, [users, search])
//     return (
//         <div className="p-4">
//             <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
//                 <div className="flex items-center justify-between">
//                     <h1 className="text-2xl font-bold">Agent/User List</h1>
//                     <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
//                         <Input
//                             type="text"
//                             placeholder="Search user..."
//                             value={search}
//                             onChange={(e) => setSearch(e.target.value)}
//                             className="input input-bordered w-full md:w-64"
//                         />
//                         <Link to="/add-new-agent">
//                             <Button>Add New User/Agent</Button>
//                         </Link>
//                     </div>
//                 </div>

//                 <div>
//                     <table className="table-sm border-base-300 table border shadow-md">
//                         <thead className="bg-gray-200">
//                             <tr className="text-sm font-medium">
//                                 <th className="border-y border-gray-300 px-4 py-2 text-center text-black">ID</th>
//                                 <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Agent Name</th>
//                                 <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Outstanding</th>
//                                 {/* <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Credit Limit</th> */}
//                                 <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Invoice</th>
//                                 <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Payment Receipt</th>
//                                 <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Payment Day</th>

//                                 <th className="border-x border-y border-gray-300 px-4 py-2 text-center text-black">Status</th>

//                                 <th className="border-y border-gray-300 px-4 py-2 text-center text-black">Action</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {!usersCount && (
//                                 <tr>
//                                     <td colSpan="12" className="border-base-300 border py-4 text-center text-sm">
//                                         No agent found
//                                     </td>
//                                 </tr>
//                             )}
//                             {/* a = agent, i = index */}
//                             {filteredUsers?.map((a, i) => (
//                                 <tr key={a._id} className="hover:bg-gray-100">
//                                     <td className="border-base-300 border text-center text-sm">{a.agentCode}</td>
//                                     <td className="border-base-300 border text-center text-sm uppercase">{a.agentName}</td>
//                                     <td className="border-base-300 border text-center text-sm uppercase">{a.outstanding}</td>
//                                     <td className="border-base-300 border text-center text-sm">
//                                         <Link
//                                             to={`/agent/invoice/${a._id}`}
//                                             className="inline-block font-medium text-blue-600 underline transition-transform duration-200 hover:scale-110"
//                                         >
//                                             View
//                                         </Link>
//                                     </td>
//                                     {/* // Update the payment receipt link: */}
//                                     <td className="border-base-300 border text-center text-sm">
//                                         <Link
//                                             to={`/agent/receipt/${a._id}`}
//                                             className="inline-block font-medium text-blue-600 underline transition-transform duration-200 hover:scale-110"
//                                         >
//                                             View
//                                         </Link>
//                                     </td>
//                                     {/*  */}
//                                     <td className="border-base-300 border text-center text-sm capitalize">{a.paymentTerms}</td>
//                                     <td className="border-base-300 border text-center text-sm capitalize">{a.status}</td>
//                                     <td className="border-base-300 flex-items flex justify-center gap-2 border text-center">
//                                         <DropDownMenu title="Action" color="blue">
//                                             <ul className="grid gap-1">
//                                                 <li>
//                                                     <Link to={`/agent-detail/${a._id}`} className="inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
//                                                         View Details
//                                                     </Link>
//                                                 </li>
//                                                 {/* <li>
//                                                     <Link className="inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">Login</Link>
//                                                 </li> */}
//                                                 <li>
//                                                     <Dialog key={a._id} open={open} onOpenChange={setOpen}>
//                                                         <DialogTrigger asChild>
//                                                             <Button className="w-full">Change Password</Button>
//                                                         </DialogTrigger>

//                                                         <DialogContent>
//                                                             <form className="space-y-4" onSubmit={(e) => handleChangePassword(e, a)}>
//                                                                 <DialogHeader>
//                                                                     <DialogTitle>Change Password of {a.agentName}</DialogTitle>
//                                                                 </DialogHeader>
//                                                                 <div className="grid gap-2">
//                                                                     <Input type="password" name="password" placeholder="New Password" className="w-full" required />
//                                                                     <Input type="password" name="confirmPassword" placeholder="Confirm Password" className="w-full" required />
//                                                                 </div>
//                                                                 <DialogFooter className="sm:justify-start">
//                                                                     <Button type="submit">Change Password</Button>
//                                                                     <DialogClose asChild>
//                                                                         <Button type="button">Cancel</Button>
//                                                                     </DialogClose>
//                                                                 </DialogFooter>
//                                                             </form>
//                                                         </DialogContent>
//                                                     </Dialog>
//                                                 </li>
//                                                 <li>
//                                                     <Dialog>
//                                                         <DialogTrigger asChild>
//                                                             <Button className="w-full">Delete</Button>
//                                                         </DialogTrigger>
//                                                         <DialogContent>
//                                                             <DialogHeader>
//                                                                 <DialogTitle>Are you sure want to delete Agent {a.agentName}?</DialogTitle>
//                                                             </DialogHeader>
//                                                             <DialogFooter className="sm:justify-start">
//                                                                 <DialogClose asChild>
//                                                                     <Button onClick={() => handleDeleteConfirmed(a._id)}>Confirm Delete</Button>
//                                                                 </DialogClose>
//                                                                 <DialogClose asChild>
//                                                                     <Button>Cancel</Button>
//                                                                 </DialogClose>
//                                                             </DialogFooter>
//                                                         </DialogContent>
//                                                     </Dialog>
//                                                 </li>
//                                             </ul>
//                                         </DropDownMenu>
//                                         <DropDownMenu title="Finance" color="cyan">
//                                             <li>
//                                                 <Link to={`deposit-amount/${a._id}`} className="mb-1 inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
//                                                     Payment Deposit
//                                                 </Link>
//                                             </li>
//                                             <li>
//                                                 <Link to={`deduct-amount/${a._id}`} className="mb-1 inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
//                                                     Deduct Amount
//                                                 </Link>
//                                             </li>

//                                             <li>
//                                                 <Link to={`account-statement/${a._id}`} className="mb-1 inline-block w-full rounded bg-gray-200 px-2 py-2 hover:bg-gray-300">
//                                                     Account Statement
//                                                 </Link>
//                                             </li>
//                                         </DropDownMenu>
//                                         <div>
//                                             <button
//                                                 className="cursor-pointer rounded bg-green-500 px-2 py-1 font-semibold text-white hover:bg-green-600"
//                                                 onClick={() => setSelectedAgent(a)}
//                                             >
//                                                 View Contact Details
//                                             </button>

//                                             {selectedAgent && (
//                                                 <dialog open className="modal">
//                                                     <div className="modal-box max-w-2xl border border-black p-6">
//                                                         <button
//                                                             onClick={() => setSelectedAgent(null)}
//                                                             className="absolute top-3 right-3 rounded bg-red-600 px-2 text-white hover:bg-red-700"
//                                                         >
//                                                             ✕
//                                                         </button>

//                                                         <h3 className="mb-5 text-lg font-bold text-black">Contact Information</h3>

//                                                         <div className="overflow-x-auto">
//                                                             <table className="w-full border border-black text-sm">
//                                                                 <thead>
//                                                                     <tr>
//                                                                         <th className="border px-3 py-2">Person Name</th>
//                                                                         <th className="border px-3 py-2">Person Email</th>
//                                                                         <th className="border px-3 py-2">Person Contact</th>
//                                                                     </tr>
//                                                                 </thead>
//                                                                 <tbody>
//                                                                     <tr>
//                                                                         <td className="border px-3 py-2 text-center">{selectedAgent.agentName || '-'}</td>
//                                                                         <td className="border px-3 py-2 text-center">{selectedAgent.companyEmail || '-'}</td>
//                                                                         <td className="border px-3 py-2 text-center">{selectedAgent.companyMobile || '-'}</td>
//                                                                     </tr>
//                                                                 </tbody>
//                                                             </table>
//                                                         </div>
//                                                     </div>
//                                                 </dialog>
//                                             )}
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>
//         </div>
//     )
// }
// const colorMap = {
//     blue: 'bg-blue-500 hover:bg-blue-600 text-white',
//     cyan: 'bg-cyan-500 hover:bg-cyan-600 text-white',
//     green: 'bg-green-500 hover:bg-green-600 text-white',
// }

// function DropDownMenu({ title, children, color }) {
//     const [position, setPosition] = useState('dropdown-bottom')
//     const dropdownRef = useRef(null)

//     useEffect(() => {
//         if (!open || !dropdownRef.current) return

//         const rect = dropdownRef.current.getBoundingClientRect()
//         const spaceBelow = window.innerHeight - rect.bottom
//         const spaceAbove = rect.top

//         if (spaceBelow < 200 && spaceAbove > spaceBelow) {
//             setPosition('dropdown-top')
//         } else {
//             setPosition('dropdown-bottom')
//         }
//     }, [])
//     return (
//         <>
//             <div ref={dropdownRef} className={`dropdown ${position} dropdown-end`} key={title}>
//                 <div tabIndex={0} role="button" className={`flex items-center gap-1 rounded ${colorMap[color]} cursor-pointer px-2 py-1 font-semibold`}>
//                     {title} <ChevronDown className="h-4 w-4" />
//                 </div>

//                 <ul tabIndex={0} className="dropdown-content rounded-box mt-2 w-52 border border-gray-300 bg-white p-4 text-left text-sm shadow-md">
//                     {children}
//                 </ul>
//             </div>
//         </>
//     )
// }
