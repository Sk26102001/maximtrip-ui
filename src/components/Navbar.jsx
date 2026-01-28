import { useState } from 'react'
// for log file
import { Bell, Circle, EyeClosed, EyeIcon, EyeOff, FileText, Hash, KeyRound, LogOut, Settings, ShieldCheck, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useAuth } from '../context/authContext'
import { AxiosInstance } from '../utils/api'
import { Button } from './ui/button'

export default function Navbar() {
    const navigate = useNavigate()
    const { user, setUser } = useAuth()

    // Modal States
    const [showOldPassword, setShowOldPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const logout = () => {
        sessionStorage.removeItem('maximtrip_token')
        localStorage.removeItem('maximtrip_token')
        setUser(null)
        navigate('/login')
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()

        const changePasswordData = new FormData(e.target)
        const data = Object.fromEntries(changePasswordData)

        try {
            await AxiosInstance.patch('/users/change-my-password', data)
            document.getElementById('my_modal_2').close()
            toast.success('Password Changed successfully')
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    // Internal Helper to ensure state access
    const renderField = (label, name, state, setState) => (
        <div className="space-y-1.5">
            <label className="ml-1 text-[10px] font-bold tracking-widest text-gray-400 uppercase">{label}</label>
            <div className="group relative">
                <input
                    type={state ? 'text' : 'password'}
                    name={name}
                    required
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium transition-all outline-none focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-500/5"
                />
                <button type="button" onClick={() => setState(!state)} className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-gray-400 transition-colors hover:text-red-600">
                    {state ? <EyeIcon size={16} /> : <EyeOff size={16} />}
                </button>
            </div>
        </div>
    )

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-md">
            <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-4">
                {/* LEFT: BRAND */}
                <div className="flex items-center gap-6">
                    <Link to="/" className="transition-opacity hover:opacity-80">
                        <img src="/assets/login.jpeg" alt="Logo" className="h-8 w-auto object-contain" />
                    </Link>
                </div>

                {/* RIGHT: USER & ACTIONS */}
                <div className="flex items-center gap-3">
                    {/* USER PROFILE SECTION */}
                    <div className="hidden cursor-default items-center gap-4 rounded-2xl border border-gray-100 border-transparent bg-gray-100 px-3 py-1.5 transition-colors lg:flex">
                        {/* AVATAR - Left Side for better flow */}
                        <div className="relative">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-gradient-to-br from-red-50 to-red-100 text-red-600 shadow-sm">
                                <User size={20} strokeWidth={2.5} />
                            </div>
                            {/* Status Indicator Dot */}
                            <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500 shadow-sm"></span>
                        </div>

                        {/* TEXT INFO */}
                        <div className="flex flex-col justify-center">
                            <div className="flex items-center gap-2">
                                <span className="text-base font-bold tracking-tight text-gray-900">{user?.fullName}</span>
                                <span className="rounded-md bg-red-700 px-2 py-0.5 text-[10px] font-black tracking-wider text-white uppercase">
                                    {user?.role?.replace('-', ' ') || 'Admin'}
                                </span>
                            </div>

                            <div className="mt-0.5 flex items-center gap-3">
                                <div className="flex items-center gap-1 text-[11px] font-medium text-gray-400">
                                    <Hash size={10} className="text-gray-300" />
                                    <span>{user?.userId}</span>
                                </div>
                                <div className="h-1 w-1 rounded-full bg-gray-300"></div>
                                <span className="text-[10px] font-bold tracking-widest text-green-600 uppercase opacity-80">Active</span>
                            </div>
                        </div>
                    </div>

                    <div className="mx-1 hidden h-8 w-px bg-gray-200 lg:block"></div>

                    {/* ACTION BUTTONS */}
                    <div className="flex items-center gap-2">
                        {/* <Link to="/logs" className="rounded-xl p-2.5 text-gray-400 transition-all hover:bg-red-50 hover:text-red-600" title="Logs">
                            <FileText size={20} />
                        </Link> */}

                        <button
                            onClick={() => document.getElementById('my_modal_2').showModal()}
                            className="rounded-xl p-2.5 text-gray-400 transition-all hover:bg-red-50 hover:text-red-600"
                        >
                            <Settings size={20} />
                        </button>

                        <Button
                            onClick={logout}
                            className="flex h-10 items-center gap-2 rounded-xl bg-red-700 px-5 text-xs font-bold tracking-widest text-white shadow-lg shadow-red-100 transition-transform hover:bg-red-800 active:scale-95"
                        >
                            <span>LOGOUT</span>
                            <LogOut size={16} strokeWidth={2.5} />
                        </Button>
                    </div>
                </div>
            </div>

            {/* PASSWORD MODAL */}
            <dialog id="my_modal_2" className="modal">
                <div className="modal-box max-w-sm overflow-hidden rounded-3xl border border-gray-100 p-0 shadow-2xl">
                    <div className="flex items-center justify-between bg-gray-900 p-6 text-white">
                        <div>
                            <h3 className="text-lg font-bold">Security Settings</h3>
                            <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">Change Password</p>
                        </div>
                        <KeyRound size={28} className="text-red-500 opacity-40" />
                    </div>

                    <form onSubmit={handleChangePassword} className="space-y-4 bg-white p-6">
                        {renderField('Current Password', 'currentPassword', showOldPassword, setShowOldPassword)}
                        <div className="my-2 h-px w-full bg-gray-100"></div>
                        {renderField('New Password', 'newPassword', showNewPassword, setShowNewPassword)}
                        {renderField('Confirm New Password', 'confirmPassword', showConfirmPassword, setShowConfirmPassword)}

                        <Button
                            type="submit"
                            className="mt-2 h-12 w-full rounded-xl bg-red-700 text-xs font-black tracking-[0.2em] text-white uppercase shadow-lg shadow-red-100 transition-all hover:-translate-y-0.5 hover:bg-red-800"
                        >
                            Update Account
                        </Button>
                    </form>
                </div>
                <form method="dialog" className="modal-backdrop bg-black/40 backdrop-blur-sm">
                    <button>close</button>
                </form>
            </dialog>
        </nav>
    )
}
