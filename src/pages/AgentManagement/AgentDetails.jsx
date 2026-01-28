import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AxiosInstance } from '../../utils/api'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
export default function AgentDetails() {
    const { agentId } = useParams()
    const [a, setA] = useState({})

    useEffect(() => {
        const fetchAgent = async () => {
            try {
                const res = await AxiosInstance.get(`/agents/${agentId}`)
                setA(res?.agent || {})
            } catch (error) {}
        }
        fetchAgent()
    }, [agentId])

    return (
        <div className="p-8">
            <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Agent/User Details</h1>
                </div>
                <div>
                    <form className="space-y-8">
                        <fieldset className="space-y-2 border border-gray-300 p-4">
                            <legend className="bg-main w-fit px-2 text-2xl font-bold text-white">Company Basic Information</legend>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="flex flex-col">
                                    <label htmlFor="agentName" className="mb-1 text-sm font-medium">
                                        Agent Name
                                    </label>
                                    <Input id="agentName" name="agentName" value={a?.agentName || ''} type="text" readOnly placeholder="Enter Agent Name" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="companyMobile" className="mb-1 text-sm font-medium">
                                        Mobile*
                                    </label>
                                    <Input id="companyMobile" name="companyMobile" type="text" readOnly value={a?.companyMobile || ''} placeholder="Enter Company Mobile" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="companyEmail" className="mb-1 text-sm font-medium">
                                        Company Email ID
                                    </label>
                                    <Input id="companyEmail" name="companyEmail" type="text" readOnly value={a?.companyEmail || ''} placeholder="Enter City Name" />
                                </div>

                                <div className="flex flex-col">
                                    <label htmlFor="loginID" className="mb-1 text-sm font-medium">
                                        Login ID
                                    </label>
                                    <Input id="loginID" name="loginID" type="text" readOnly value={a?.loginID || ''} placeholder="Login ID" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="paymentTerms" className="mb-1 text-sm font-medium">
                                        Payment Terms
                                    </label>
                                    <Select name="paymentTerms" id="paymentTerms" disabled value={a?.paymentTerms || ''} defaultValue="monday">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Theme" />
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
                                <div className="flex flex-col">
                                    <label htmlFor="planClass" className="mb-1 text-sm font-medium">
                                        Class
                                    </label>
                                    <Select name="planClass" id="planClass" disabled value={a?.planClass || ''} defaultValue="plan_free">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="-- Select Class --" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="plan_free">PLAN FREE</SelectItem>
                                            <SelectItem value="plan_100">PLAN 100</SelectItem>
                                            <SelectItem value="plan_200">PLAN 200</SelectItem>
                                            <SelectItem value="plan_300">PLAN 300</SelectItem>
                                            <SelectItem value="plan_400">PLAN 400</SelectItem>
                                            <SelectItem value="plan_500">PLAN 500</SelectItem>
                                            <SelectItem value="plan_50">PLAN 50</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="supplier" className="mb-1 text-sm font-medium">
                                        Supplier
                                    </label>
                                    <Select name="supplier" id="supplier" value={a?.supplier?.toString() || ''} disabled defaultValue="true">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Theme" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="true">Yes</SelectItem>
                                            <SelectItem value="false">No</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="creditLimitLock" className="mb-1 text-sm font-medium">
                                        Credit Limit Lock?
                                    </label>
                                    <Select name="creditLimitLock" id="creditLimitLock" value={a?.creditLimitLock?.toString() || ''} disabled defaultValue="false">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="-- Select Credit Limit --" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="true">Yes</SelectItem>
                                            <SelectItem value="false">No</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </fieldset>
                        <fieldset className="space-y-2 border border-gray-300 p-4">
                            <legend className="bg-main w-fit px-2 text-2xl font-bold text-white">Tax Information</legend>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="flex flex-col">
                                    <label htmlFor="gstHolderName" className="mb-1 text-sm font-medium">
                                        GST Holder Name
                                    </label>
                                    <Input id="gstHolderName" name="gstHolderName" type="text" readOnly value={a?.gstHolderName || ''} placeholder="Enter GST Holder Name" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="gstNumber" className="mb-1 text-sm font-medium">
                                        GST Number
                                    </label>
                                    <Input id="gstNumber" name="gstNumber" type="text" readOnly value={a?.gstNumber || ''} placeholder="Enter GST Number" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="panNumber" className="mb-1 text-sm font-medium">
                                        Pan Number
                                    </label>
                                    <Input id="panNumber" name="panNumber" type="text" readOnly value={a?.panNumber || ''} placeholder="Enter Pan Number" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="aadharNumber" className="mb-1 text-sm font-medium">
                                        Aadhar Number
                                    </label>
                                    <Input id="aadharNumber" name="aadharNumber" type="text" readOnly value={a?.aadharNumber || ''} placeholder="Enter Aadhar Number" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="gstFile" className="mb-1 text-sm font-medium">
                                        Uploaded GST
                                    </label>
                                    <Button
                                        onClick={() => window.open(a?.gstFile, '_blank')}
                                        className="hover:bg-main cursor-pointer rounded border bg-transparent py-1 text-black transition-all hover:text-white"
                                    >
                                        View GST
                                    </Button>
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="panFile" className="mb-1 text-sm font-medium">
                                        Uploaded Pan
                                    </label>
                                    <Button
                                        onClick={() => window.open(a?.panFile, '_blank')}
                                        className="hover:bg-main cursor-pointer rounded border bg-transparent py-1 text-black transition-all hover:text-white"
                                    >
                                        View Pan
                                    </Button>
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="aadharFile" className="mb-1 text-sm font-medium">
                                        Uploaded Aadhar
                                    </label>
                                    <Button
                                        onClick={() => window.open(a?.aadharFile, '_blank')}
                                        className="hover:bg-main cursor-pointer rounded border bg-transparent py-1 text-black transition-all hover:text-white"
                                    >
                                        View Aadhar File
                                    </Button>
                                </div>
                            </div>
                        </fieldset>
                        <fieldset className="space-y-2 border border-gray-300 p-4">
                            <legend className="bg-main w-fit px-2 text-2xl font-bold text-white">Contact Information</legend>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="flex flex-col">
                                    <label htmlFor="contactName" className="mb-1 text-sm font-medium">
                                        Contact Person Name
                                    </label>
                                    <Input id="contactName" name="contactName" type="text" readOnly value={a?.contactName || ''} placeholder="Enter Contact Person's Name" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="contactDesignation" className="mb-1 text-sm font-medium">
                                        Contact Person Designation
                                    </label>
                                    <Input
                                        id="contactDesignation"
                                        name="contactDesignation"
                                        type="text"
                                        readOnly
                                        value={a?.contactDesignation || ''}
                                        placeholder="Enter Contact Person's Designation"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="contactEmail" className="mb-1 text-sm font-medium">
                                        Contact Person Email
                                    </label>
                                    <Input id="contactEmail" name="contactEmail" type="email" readOnly value={a?.contactEmail || ''} placeholder="Enter Contact Person's Email" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="contactMobile" className="mb-1 text-sm font-medium">
                                        Contact Person Mobile
                                    </label>
                                    <Input
                                        id="contactMobile"
                                        name="contactMobile"
                                        type="text"
                                        readOnly
                                        value={a?.contactMobile || ''}
                                        placeholder="Enter Contact Person's Mobile"
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="address" className="mb-1 text-sm font-medium">
                                        Address
                                    </label>
                                    <Input id="address" name="address" type="text" readOnly value={a?.address || ''} placeholder="Enter Address" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="city" className="mb-1 text-sm font-medium">
                                        City
                                    </label>
                                    <Input id="city" name="city" type="text" readOnly value={a?.city || ''} placeholder="Enter City Name" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="address" className="mb-1 text-sm font-medium">
                                        State
                                    </label>
                                    <Input id="state" name="state" type="text" readOnly value={a?.state || ''} placeholder="Enter State Name" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="country" className="mb-1 text-sm font-medium">
                                        Country
                                    </label>
                                    <Input id="country" name="country" type="text" readOnly value={a?.country || ''} placeholder="Enter Country" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="pincode" className="mb-1 text-sm font-medium">
                                        Pincode
                                    </label>
                                    <Input id="pincode" name="pincode" type="text" readOnly value={a?.pincode || ''} placeholder="Enter Pincode" />
                                </div>
                                <div className="flex flex-col">
                                    <label htmlFor="remark" className="mb-1 text-sm font-medium">
                                        Remark
                                    </label>
                                    <Input id="remark" name="remark" type="text" readOnly value={a?.remark || ''} placeholder="Enter Remark" />
                                </div>
                            </div>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    )
}
