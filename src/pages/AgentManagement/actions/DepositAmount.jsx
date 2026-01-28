import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AxiosInstance } from '@/utils/api'

export default function DepositAmount() {
    const { agentId } = useParams()
    const [a, setA] = useState({})
    const [showTransactionDetails, setShowTransactionDetails] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        const fetchAgent = async () => {
            try {
                const res = await AxiosInstance.get(`/agents/${agentId}`)
                setA(res?.agent || {})
            } catch (error) {
                toast.error('Failed to fetch agent details')
            }
        }
        fetchAgent()
    }, [agentId])

    const handleFormData = async (e) => {
        e.preventDefault()
        const formData = new FormData(e.target)
        const data = Object.fromEntries(formData)

        // Prepare transaction details if provided
        const transactionDetails = {
            from: data.from || undefined,
            to: data.to || undefined,
            travelDate: data.travelDate || undefined,
            seat: data.seat || undefined,
            pnr: data.pnr || undefined,
            passengerName: data.passengerName || undefined,
        }

        // Remove transaction detail fields from main data
        const { from, to, travelDate, seat, pnr, passengerName, ...mainData } = data

        // Add transactionDetails if any field exists
        const payload = {
            ...mainData,
            ...(Object.values(transactionDetails).some((val) => val) && { transactionDetails }),
        }

        try {
            await AxiosInstance.post(`/agents/deposit/${agentId}`, payload)
            toast.success('Amount added successfully')
            navigate('/agent-list')
        } catch (error) {
            toast.error(error.response?.data?.message || 'Something went wrong')
        }
    }

    return (
        <div className="p-8">
            <div className="bg-main rounded-t px-4 py-2 font-semibold text-white">
                <h1>Add Virtual Top-up</h1>
            </div>
            <div className="mx-auto rounded bg-white p-4 shadow-xl">
                <div className="flex items-center justify-between">
                    <div>
                        Agent Name: <span className="text-main font-semibold">{a.agentName}</span>
                    </div>
                    <div>
                        Limit: <span className="text-main font-semibold">INR</span>
                    </div>
                    <div>
                        Outstanding Receivable: <span className="text-main font-semibold">{a.outstanding}</span>
                    </div>
                </div>
                <form className="my-8 space-y-6" onSubmit={handleFormData}>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <label htmlFor="amount" className="mb-1 block text-sm font-medium">
                                Enter Amount
                            </label>
                            <Input id="amount" type="number" name="amount" required placeholder="Enter Amount" />
                        </div>
                        <div>
                            <label htmlFor="paymentMode" className="mb-1 block text-sm font-medium">
                                Payment Mode
                            </label>
                            <Select name="paymentMode" required>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="-- Select Payment Mode --" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="bank_transfer_j_&_k_bank">Bank Transfer [J&K Bank]</SelectItem>
                                    <SelectItem value="bank_transfer_hdfc_bank">Bank Transfer [HDFC Bank]</SelectItem>
                                    <SelectItem value="bank_transfer_icici_bank">Bank Transfer [ICICI Bank]</SelectItem>
                                    <SelectItem value="bank_transfer_axis_bank">Bank Transfer [Axis Bank]</SelectItem>
                                    <SelectItem value="google_pay">Google Pay</SelectItem>
                                    <SelectItem value="paytm">Paytm</SelectItem>
                                    <SelectItem value="cash">Cash</SelectItem>
                                    <SelectItem value="cheque">Cheque</SelectItem>
                                    <SelectItem value="credit_card">Credit Card</SelectItem>
                                    <SelectItem value="refund">Refund</SelectItem>
                                    <SelectItem value="purchase">Purchase</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label htmlFor="date" className="mb-1 block text-sm font-medium">
                                Select Date
                            </label>
                            <Input id="date" type="date" name="date" required />
                        </div>
                    </div>

                    {/* Transaction Details Toggle */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="showTransactionDetails"
                            checked={showTransactionDetails}
                            onChange={(e) => setShowTransactionDetails(e.target.checked)}
                            className="h-4 w-4 rounded"
                        />
                        <label htmlFor="showTransactionDetails" className="text-sm font-medium">
                            Add Transaction Details (Optional)
                        </label>
                    </div>

                    {/* Transaction Details Fields */}
                    {showTransactionDetails && (
                        <div className="rounded-lg border p-4">
                            <h3 className="mb-4 font-semibold">Transaction Details</h3>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div>
                                    <label htmlFor="from" className="mb-1 block text-sm font-medium">
                                        From Code
                                    </label>
                                    <Input id="from" type="text" name="from" placeholder="Departure location" />
                                </div>
                                <div>
                                    <label htmlFor="to" className="mb-1 block text-sm font-medium">
                                        To Code
                                    </label>
                                    <Input id="to" type="text" name="to" placeholder="Arrival location" />
                                </div>
                                <div>
                                    <label htmlFor="travelDate" className="mb-1 block text-sm font-medium">
                                        Travel Date
                                    </label>
                                    <Input id="travelDate" type="date" name="travelDate" />
                                </div>
                                <div>
                                    <label htmlFor="seat" className="mb-1 block text-sm font-medium">
                                        Seat Number
                                    </label>
                                    <Input id="seat" type="text" name="seat" placeholder="e.g., 12A" />
                                </div>
                                <div>
                                    <label htmlFor="pnr" className="mb-1 block text-sm font-medium">
                                        PNR Number
                                    </label>
                                    <Input id="pnr" type="text" name="pnr" placeholder="PNR number" />
                                </div>
                                <div>
                                    <label htmlFor="passengerName" className="mb-1 block text-sm font-medium">
                                        Passenger Name
                                    </label>
                                    <Input id="passengerName" type="text" name="passengerName" placeholder="e.g., Mr UJJWAL SHARMA" />
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <label htmlFor="remark" className="mb-1 block text-sm font-medium">
                            Remark
                        </label>
                        <textarea className="w-full resize-none rounded border p-2" rows={2} name="remark" id="remark" placeholder="Enter Remark"></textarea>
                    </div>

                    <div className="flex gap-2 pt-4">
                        <Button type="submit">Save</Button>
                        <Button type="button" variant="outline" onClick={() => navigate('/agent-list')}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
