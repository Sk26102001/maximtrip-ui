// src/components/AddStaffForm.jsx
import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { EyeIcon, EyeClosed } from "lucide-react"
import { toast } from "sonner"
import { AxiosInstance } from "../../utils/api"
import { useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function EditStaff() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [showForm, setShowForm] = useState(false)
    const [showOldPassword, setShowOldPassword] = useState(false)
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [formData, setFormData] = useState({
        role: "",
        firstName: "",
        lastName: "",
        email: "",
        mobile: "",
        loginId: "",
    })

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await AxiosInstance.get(`/users/${id}`)
                const user = res.user
                setFormData({
                    role: user.role || "",
                    firstName: user.firstName || "",
                    lastName: user.lastName || "",
                    email: user.email || "",
                    mobile: user.mobile || "",
                    loginId: user.loginId || "",
                })
            } catch (error) {
                toast.error("Failed to log user")
            }
        }
        fetchUser()
    }, [id])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            await AxiosInstance.put(`/users/${id}`, formData)
            toast.success("Staff updated successfully")
            navigate("/staff-list")
        } catch (error) {
            toast.error(error?.message || "Failed to update staff")
        }
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()
        const changePasswordData = new FormData(e.target)
        const data = Object.fromEntries(changePasswordData)
        try {
            await AxiosInstance.patch(`/users/change-password/${id}`, data)
            toast.success("Staff password updated successfully")
            navigate("/staff-list")
        } catch (error) {
            toast.error(error?.message || "Failed to change password")
        }
    }

    return (
        <div className="p-8">
            <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
                <div className="flex items-center justify-between">
                    <h2 className="mb-8 text-2xl font-bold">Edit Staff</h2>
                    <Button onClick={() => setShowForm(!showForm)} className="cursor-pointer">
                        Change Password
                    </Button>
                </div>
                {showForm && (
                    <form onSubmit={handleChangePassword} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <div className="grid gap-1">
                                <label htmlFor="current-password">Current Password</label>
                                <div className="relative">
                                    <Input
                                        type={showOldPassword ? "text" : "password"}
                                        name="currentPassword"
                                        id="current-password"
                                        required
                                        placeholder="Current Password"
                                        className="focus:ring-none focus:border-main w-full rounded border border-gray-300 p-2 transition-all focus:outline-none"
                                    />
                                    <Button
                                        className="text-main absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer bg-transparent hover:bg-transparent"
                                        type="button"
                                        title={showOldPassword ? "Hide Password" : "Show Password"}
                                        onClick={() => setShowOldPassword(!showOldPassword)}
                                    >
                                        {showOldPassword ? <EyeClosed /> : <EyeIcon />}
                                    </Button>
                                </div>
                            </div>
                            <div className="grid gap-1">
                                <label htmlFor="new-password">New Password</label>
                                <div className="relative">
                                    <Input
                                        type={showNewPassword ? "text" : "password"}
                                        name="newPassword"
                                        id="new-password"
                                        required
                                        placeholder="New Password"
                                        className="focus:ring-none focus:border-main w-full rounded border border-gray-300 p-2 transition-all focus:outline-none"
                                    />
                                    <Button
                                        className="text-main absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer bg-transparent hover:bg-transparent"
                                        type="button"
                                        title={showNewPassword ? "Hide Password" : "Show Password"}
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                    >
                                        {showNewPassword ? <EyeClosed /> : <EyeIcon />}
                                    </Button>
                                </div>
                            </div>
                            <div className="grid gap-1">
                                <label htmlFor="confirm-password">Confirm New Password</label>

                                <div className="relative">
                                    <Input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        id="confirm-password"
                                        required
                                        placeholder="Confirm Password"
                                        className="focus:ring-none focus:border-main w-full rounded border border-gray-300 p-2 transition-all focus:outline-none"
                                    />{" "}
                                    <Button
                                        className="text-main absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer bg-transparent hover:bg-transparent"
                                        type="button"
                                        title={
                                            showConfirmPassword ? "Hide Password" : "Show Password"
                                        }
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <EyeClosed /> : <EyeIcon />}
                                    </Button>
                                </div>
                            </div>
                        </div>
                        <Button type="submit" className="">
                            Change Password
                        </Button>
                    </form>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="grid gap-1">
                            <label htmlFor="firstName">First Name*</label>
                            <Input
                                type="text"
                                name="firstName"
                                id="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                                placeholder="Enter Staff First Name"
                            />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="lastName">Last Name*</label>
                            <Input
                                type="text"
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                required
                                onChange={handleChange}
                                placeholder="Enter Staff Last Name"
                            />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="email">Email*</label>
                            <Input
                                type="email"
                                name="email"
                                id="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Email ID"
                                required
                            />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="mobile">Mobile*</label>
                            <Input
                                type="tel"
                                name="mobile"
                                id="mobile"
                                value={formData.mobile}
                                onChange={handleChange}
                                placeholder="Mobile Number"
                                required
                            />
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
                            <select
                                name="role"
                                id="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="focus:ring-none focus:border-main w-full rounded border border-gray-300 p-2 transition-all focus:outline-none"
                            >
                                <option value="">Select Role</option>
                                <option value="super-admin">Super Admin</option>
                                <option value="admin">Admin</option>
                                <option value="staff">Staff</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            type="submit"
                            className="bg-main text-lg text-white shadow-md transition-all duration-300 hover:shadow-lg"
                        >
                            Update
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
