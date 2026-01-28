// src/components/AddStaffForm.jsx
import { useState } from 'react'
import { EyeClosed, EyeIcon, EyeOffIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { AxiosInstance } from '../../utils/api'

export default function AddStaffForm() {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [formData, setFormData] = useState({
        role: '',
        firstName: '',
        lastName: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: '',
        loginId: '',
        // modules: [],
    })

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }
    const handleReset = () => {
        setFormData({
            role: '',
            firstName: '',
            lastName: '',
            email: '',
            mobile: '',
            password: '',
            confirmPassword: '',
            loginId: '',
            // modules: [],
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match')
            return
        }
        try {
            await AxiosInstance.post('/users', formData)
            toast.success('Staff added successfully')
            navigate('/staff-list')
            handleReset()
        } catch (error) {
            toast.error(error?.message)
        }
    }

    return (
        <div className="p-8">
            <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
                <h2 className="mb-8 text-2xl font-bold">Add New Staff</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="grid gap-1">
                            <label htmlFor="firstName">First Name*</label>
                            <Input type="text" name="firstName" id="firstName" value={formData.firstName} onChange={handleChange} required placeholder="Enter Staff First Name" />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="lastName">Last Name*</label>
                            <Input type="text" id="lastName" name="lastName" value={formData.lastName} required onChange={handleChange} placeholder="Enter Staff Last Name" />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="email">Email*</label>
                            <Input type="email" name="email" id="email" value={formData.email} onChange={handleChange} placeholder="Email ID" required />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="mobile">Mobile*</label>
                            <Input type="tel" name="mobile" id="mobile" value={formData.mobile} onChange={handleChange} placeholder="Mobile Number" required />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="password">Password*</label>
                            <div className="relative">
                                <Input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Login Password"
                                    required
                                />
                                <button
                                    className="text-main absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer"
                                    type="button"
                                    title={showPassword ? 'Hide Password' : 'Show Password'}
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeIcon />: <EyeOffIcon />}
                                </button>
                            </div>
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="confirmPassword">Confirm Password*</label>
                            <div className="relative">
                                <Input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm Password"
                                    required
                                />
                                <button
                                    className="text-main absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer"
                                    type="button"
                                    title={showConfirmPassword ? 'Hide Password' : 'Show Password'}
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showPassword ? <EyeIcon />: <EyeOffIcon />}
                                </button>
                            </div>
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="loginId">Login ID*</label>
                            <Input
                                type="text"
                                id="loginId"
                                name="loginId"
                                value={formData.loginId}
                                onChange={handleChange}
                                placeholder="Login ID (8–12 characters)"
                                minLength={8}
                                maxLength={12}
                                required
                            />
                        </div>

                        <div className="grid gap-1">
                            <label htmlFor="role">Role</label>
                            <Select
                                name="role"
                                id="role"
                                value={formData.role}
                                // 👇 CHANGE THIS: Use onValueChange and update state directly
                                onValueChange={(value) => setFormData((prev) => ({ ...prev, role: value }))}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Select Role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="super-admin">Super Admin</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="staff">Staff</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button type="submit" className="bg-main text-lg text-white shadow-md transition-all duration-300 hover:shadow-lg">
                            Register
                        </Button>
                        <Button type="button" onClick={handleReset} className="bg-main text-lg text-white shadow-md transition-all duration-300 hover:shadow-lg">
                            Reset
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
