import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { useAuth } from '../context/authContext'
import { AxiosInstance } from '../utils/api'

export default function Login() {
    const { refetchUser } = useAuth()

    const [auth, setAuth] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [rememberMe, setRememberMe] = useState(false)
    const [loading, setLoading] = useState(false)

    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault()

        if (!auth || !password) {
            toast.error('Email/LoginId and password are required')
            return
        }

        try {
            setLoading(true)

            const res = await AxiosInstance.post('/users/login', {
                auth,
                password,
            })

            if (rememberMe) {
                localStorage.setItem('maximtrip_token', res.authToken)
            } else {
                sessionStorage.setItem('maximtrip_token', res.authToken)
            }

            await refetchUser()
            toast.success('Login successful 🎉')
            navigate('/')
        } catch (err) {
            toast.error(err.response?.data?.message || 'Invalid credentials')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-[100dvh] items-center justify-center p-4 md:ml-7 md:p-6">
            <div className="z-50 w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_0_15px_0_rgba(0,0,0,0.3)] md:p-10 md:shadow-[0_0_25px_0_rgba(0,0,0,0.5)]">
                {/* Logo */}
                <div className="mb-6 flex justify-center md:mb-10">
                    <img src="/assets/login.jpeg" alt="Maximtrip" className="h-8 w-auto object-contain md:h-10" />
                </div>

                {/* Person Icon */}
                <div className="mb-4 flex justify-center md:mb-2">
                    <div className="bg-main/10 flex h-14 w-14 items-center justify-center rounded-full md:h-16 md:w-16">
                        <User size={28} className="text-main md:size-8" />
                    </div>
                </div>

                <h2 className="text-main mb-6 text-center text-2xl font-bold md:mb-8 md:text-3xl">Admin Login</h2>

                <form onSubmit={handleLogin} className="space-y-5 md:space-y-6">
                    {/* Email */}
                    <div>
                        <label htmlFor="auth" className="mb-2 block text-sm font-medium md:text-base">
                            Email / LoginId
                        </label>

                        <div className="relative">
                            <Mail size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500 md:left-4 md:size-5" />

                            <Input
                                type="text"
                                id="auth"
                                className="border-main h-11 pl-10 text-sm md:h-12 md:pl-12 md:text-base"
                                value={auth}
                                onChange={(e) => setAuth(e.target.value)}
                                placeholder="Enter your email or login id"
                                required
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="password" className="mb-2 block text-sm font-medium md:text-base">
                            Password
                        </label>

                        <div className="relative">
                            <Lock size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500 md:left-4 md:size-5" />

                            <Input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                className="border-main h-11 pr-10 pl-10 text-sm md:h-12 md:pr-12 md:pl-12 md:text-base"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                            />

                            <button
                                type="button"
                                className="hover:text-main absolute top-1/2 right-3 -translate-y-1/2 text-gray-600 md:right-4"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <Eye size={18} className="md:size-5" /> : <EyeOff size={18} className="md:size-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Remember Me */}
                    <div className="flex items-center justify-between text-xs md:text-sm">
                        <label className="flex cursor-pointer items-center gap-2">
                            <input type="checkbox" className="checkbox checkbox-xs border-main md:checkbox-sm border" onChange={() => setRememberMe(!rememberMe)} />
                            Remember Me
                        </label>
                    </div>

                    {/* Submit */}
                    <Button
                        type="submit"
                        disabled={loading}
                        className="bg-main h-11 w-full text-base text-white transition-all duration-300 ease-in-out hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 md:h-12 md:text-xl"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </Button>
                </form>
            </div>
        </div>
    )
}

// before responsive

// import { useState } from 'react'
// import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
// import { useNavigate } from 'react-router-dom'
// import { toast } from 'sonner'

// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'

// import { useAuth } from '../context/authContext'
// import { AxiosInstance } from '../utils/api'

// export default function Login() {
//     const { refetchUser } = useAuth()

//     const [auth, setAuth] = useState('')
//     const [password, setPassword] = useState('')
//     const [showPassword, setShowPassword] = useState(false)
//     const [rememberMe, setRememberMe] = useState(false)
//     const [loading, setLoading] = useState(false)

//     const navigate = useNavigate()

//     const handleLogin = async (e) => {
//         e.preventDefault()

//         if (!auth || !password) {
//             toast.error('Email/LoginId and password are required')
//             return
//         }

//         try {
//             setLoading(true)

//             const res = await AxiosInstance.post('/users/login', {
//                 auth,
//                 password,
//             })

//             if (rememberMe) {
//                 localStorage.setItem('maximtrip_token', res.authToken)
//             } else {
//                 sessionStorage.setItem('maximtrip_token', res.authToken)
//             }

//             await refetchUser()
//             toast.success('Login successful 🎉')
//             navigate('/')
//         } catch (err) {
//             toast.error(err.response?.data?.message || 'Invalid credentials')
//         } finally {
//             setLoading(false)
//         }
//     }

//     return (
//         <div className="ml-7 flex min-h-[100dvh] items-center justify-center p-6">
//             <div className="z-50 w-full max-w-md rounded-2xl border border-gray-100 bg-white p-10 shadow-[0_0_25px_0_rgba(0,0,0,0.5)]">
//                 {/* Logo with the "Drop Shadow" you requested */}
//                 <div className="mb-10 flex justify-center">
//                     <img src="/assets/login.jpeg" alt="Maximtrip" className="h-10 w-auto object-contain filter" />
//                 </div>

//                 {/* Person Icon */}
//                 <div className="mb-2 flex justify-center">
//                     <div className="bg-main/10 flex h-16 w-16 items-center justify-center rounded-full">
//                         <User size={32} className="text-main" />
//                     </div>
//                 </div>

//                 <h2 className="text-main mb-8 text-center text-3xl font-bold">Admin Login</h2>

//                 <form onSubmit={handleLogin} className="space-y-6">
//                     {/* Email */}
//                     <div>
//                         <label htmlFor="auth" className="mb-2 block text-base font-medium">
//                             Email / LoginId
//                         </label>

//                         <div className="relative">
//                             <Mail size={20} className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-500" />

//                             <Input
//                                 type="text"
//                                 id="auth"
//                                 className="border-main h-12 pl-12 text-base"
//                                 value={auth}
//                                 onChange={(e) => setAuth(e.target.value)}
//                                 placeholder="Enter your email or login id"
//                                 required
//                             />
//                         </div>
//                     </div>

//                     {/* Password */}
//                     <div>
//                         <label htmlFor="password" className="mb-2 block text-base font-medium">
//                             Password
//                         </label>

//                         <div className="relative">
//                             <Lock size={20} className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-500" />

//                             <Input
//                                 type={showPassword ? 'text' : 'password'}
//                                 id="password"
//                                 className="border-main h-12 pr-12 pl-12 text-base"
//                                 value={password}
//                                 onChange={(e) => setPassword(e.target.value)}
//                                 placeholder="Enter your password"
//                                 required
//                             />

//                             <button
//                                 type="button"
//                                 className="hover:text-main absolute top-1/2 right-4 -translate-y-1/2 text-gray-600"
//                                 onClick={() => setShowPassword(!showPassword)}
//                             >
//                                 {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
//                             </button>
//                         </div>
//                     </div>

//                     {/* Remember Me */}
//                     <div className="flex items-center justify-between text-sm">
//                         <label className="flex cursor-pointer items-center gap-2">
//                             <input type="checkbox" className="checkbox checkbox-sm border-main border" onChange={() => setRememberMe(!rememberMe)} />
//                             Remember Me
//                         </label>
//                     </div>

//                     {/* Submit */}
//                     <Button
//                         type="submit"
//                         disabled={loading}
//                         className="bg-main h-12 w-full text-xl text-white transition-all duration-300 ease-in-out hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
//                     >
//                         {loading ? 'Logging in...' : 'Login'}
//                     </Button>
//                 </form>
//             </div>
//         </div>
//     )
// }
