import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { useAuth } from '../../context/authContext'
import { AxiosInstance } from '../../utils/api'

// import { getLoginIdFromToken } from "@/utils/getLoginIdFromToken"

export default function AddAgent() {
    const navigate = useNavigate()
    const { user, setUser } = useAuth()
    const handleFormData = async (e) => {
        e.preventDefault()
        const formData = new FormData(e.target)
        try {
            const res = await AxiosInstance.post('/agents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            if (res.success) {
                toast.success('Agent added successfully')
                navigate('/agent-list')
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // const loginId = getLoginIdFromToken()
    // console.log(loginId)
    // console.log(user.loginId)

    return (
        <div className="p-8">
            <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Add Agent/User</h1>
                </div>
                <div>
                    <form className="space-y-8" onSubmit={handleFormData}>
                        <fieldset className="space-y-2 border border-gray-300 p-4">
                            <legend className="bg-main w-fit px-2 text-2xl font-bold text-white">Company Basic Information</legend>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="flex flex-col">
                                    <label htmlFor="agentName" className="mb-1 text-sm font-medium">
                                        Agent Name
                                    </label>
                                    <Input
                                        id="agentName"
                                        name="agentName"
                                        type="text"
                                        required
                                        placeholder="Enter Agent Name"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="companyMobile" className="mb-1 text-sm font-medium">
                                        Mobile*
                                    </label>
                                    <Input
                                        id="companyMobile"
                                        name="companyMobile"
                                        type="text"
                                        required
                                        placeholder="Enter Company Mobile"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="companyEmail" className="mb-1 text-sm font-medium">
                                        Company Email ID
                                    </label>
                                    <Input
                                        id="companyEmail"
                                        name="companyEmail"
                                        type="text"
                                        required
                                        placeholder="Enter City Name"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>

                                <div className="flex flex-col">
                                    <label htmlFor="paymentTerms" className="mb-1 text-sm font-medium">
                                        Payment Terms
                                    </label>
                                    <Select name="paymentTerms" id="paymentTerms" required defaultValue="monday">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder=" -- Select Payment Terms --" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="monday">Monday</SelectItem>
                                            <SelectItem value="tuesday">Tuesday</SelectItem>
                                            <SelectItem value="wednesday">Wednesday</SelectItem>
                                            <SelectItem value="thusday">Thusday</SelectItem>
                                            <SelectItem value="friday">Friday</SelectItem>
                                            <SelectItem value="saturday">Saturday</SelectItem>
                                            <SelectItem value="sunday">Sunday</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </fieldset>
                        <fieldset className="space-y-2 border border-gray-300 p-4">
                            <legend className="bg-main w-fit px-2 text-2xl font-bold text-white">Tax Information (Optional)</legend>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="flex flex-col">
                                    <label htmlFor="gstHolderName" className="mb-1 text-sm font-medium">
                                        GST Holder Name
                                    </label>
                                    <Input
                                        id="gstHolderName"
                                        name="gstHolderName"
                                        type="text"
                                        placeholder="Enter GST Holder Name"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="gstNumber" className="mb-1 text-sm font-medium">
                                        GST Number
                                    </label>
                                    <Input
                                        id="gstNumber"
                                        name="gstNumber"
                                        type="text"
                                        placeholder="Enter GST Number"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="panNumber" className="mb-1 text-sm font-medium">
                                        Pan Number
                                    </label>
                                    <Input
                                        id="panNumber"
                                        name="panNumber"
                                        type="text"
                                        placeholder="Enter Pan Number"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="aadharNumber" className="mb-1 text-sm font-medium">
                                        Aadhar Number
                                    </label>
                                    <Input
                                        id="aadharNumber"
                                        name="aadharNumber"
                                        type="text"
                                        placeholder="Enter Aadhar Number"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="gstFile" className="mb-1 text-sm font-medium">
                                        Upload GST
                                    </label>
                                    <Input id="gstFile" name="gstFile" type="file" className="file-input ring-none ouline-none focus:ring-none w-full focus:outline-none" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="panFile" className="mb-1 text-sm font-medium">
                                        Upload Pan
                                    </label>
                                    <Input id="panFile" name="panFile" type="file" className="file-input ring-none ouline-none focus:ring-none w-full focus:outline-none" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="aadharFile" className="mb-1 text-sm font-medium">
                                        Upload Aadhar
                                    </label>
                                    <Input id="aadharFile" name="aadharFile" type="file" className="file-input ring-none ouline-none focus:ring-none w-full focus:outline-none" />
                                </div>
                            </div>
                        </fieldset>
                        <fieldset className="space-y-2 border border-gray-300 p-4">
                            <legend className="bg-main w-fit px-2 text-2xl font-bold text-white">Contact Information (Optional)</legend>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="flex flex-col">
                                    <label htmlFor="contactName" className="mb-1 text-sm font-medium">
                                        Contact Person Name
                                    </label>
                                    <Input
                                        id="contactName"
                                        name="contactName"
                                        type="text"
                                        placeholder="Enter Contact Person's Name"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="contactDesignation" className="mb-1 text-sm font-medium">
                                        Contact Person Designation
                                    </label>
                                    <Input
                                        id="contactDesignation"
                                        name="contactDesignation"
                                        type="text"
                                        placeholder="Enter Contact Person's Designation"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="contactEmail" className="mb-1 text-sm font-medium">
                                        Contact Person Email
                                    </label>
                                    <Input
                                        id="contactEmail"
                                        name="contactEmail"
                                        type="email"
                                        placeholder="Enter Contact Person's Email"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="contactMobile" className="mb-1 text-sm font-medium">
                                        Contact Person Mobile
                                    </label>
                                    <Input
                                        id="contactMobile"
                                        name="contactMobile"
                                        type="text"
                                        placeholder="Enter Contact Person's Mobile"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="address" className="mb-1 text-sm font-medium">
                                        Address
                                    </label>
                                    <Input
                                        id="address"
                                        name="address"
                                        type="text"
                                        placeholder="Enter Address"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="city" className="mb-1 text-sm font-medium">
                                        City
                                    </label>
                                    <Input
                                        id="city"
                                        name="city"
                                        type="text"
                                        placeholder="Enter City Name"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="address" className="mb-1 text-sm font-medium">
                                        State
                                    </label>
                                    <Input
                                        id="state"
                                        name="state"
                                        type="text"
                                        placeholder="Enter State Name"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="country" className="mb-1 text-sm font-medium">
                                        Country
                                    </label>
                                    <Input
                                        id="country"
                                        name="country"
                                        type="text"
                                        placeholder="Enter Country"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="pincode" className="mb-1 text-sm font-medium">
                                        Pincode
                                    </label>
                                    <Input
                                        id="pincode"
                                        name="pincode"
                                        type="text"
                                        placeholder="Enter Pincode"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div>
                                {/* <div className="flex flex-col">
                                    <label htmlFor="remark" className="mb-1 text-sm font-medium">
                                        Remark
                                    </label>
                                    <Input
                                        id="remark"
                                        name="remark"
                                        type="text"
                                        required
                                        placeholder="Enter Remark"
                                        className="input input-bordered ring-none ouline-none focus:ring-none w-full focus:outline-none"
                                    />
                                </div> */}
                            </div>
                        </fieldset>
                        <div className="pt-4">
                            <Button type="submit">Add Agent/User</Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
