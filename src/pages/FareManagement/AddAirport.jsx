import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { AxiosInstance } from "@/utils/api"

export default function AddAirport() {
    const navigate = useNavigate()
    const handleSubmit = async (e) => {
        e.preventDefault()

        const data = new FormData(e.target)

        try {
            const response = await AxiosInstance.post("/airports", data)
            toast.success("Airport added successfully")
            navigate("/airports")
        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <div className="p-8">
            <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Add Airport</h1>
                </div>
                <div>
                    <form className="space-y-4" onSubmit={(e) => handleSubmit(e)}>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div className="flex flex-col">
                                <label htmlFor="airportCode" className="mb-1 text-sm font-medium">
                                    Airport Code
                                </label>
                                <Input
                                    id="airportCode"
                                    name="airportCode"
                                    type="text"
                                    required
                                    placeholder="Enter Airport Code"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label htmlFor="airportName" className="mb-1 text-sm font-medium">
                                    Airport Name
                                </label>
                                <Input
                                    id="airportName"
                                    name="airportName"
                                    type="text"
                                    required
                                    placeholder="Enter Airport Name"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label htmlFor="airportCity" className="mb-1 text-sm font-medium">
                                    Airport City Name
                                </label>
                                <Input
                                    id="airportCity"
                                    name="airportCity"
                                    type="text"
                                    required
                                    placeholder="Enter City Name"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label htmlFor="noOfAirports" className="mb-1 text-sm font-medium">
                                    Number of airports
                                </label>
                                <Input
                                    id="noOfAirports"
                                    name="noOfAirports"
                                    type="number"
                                    required
                                    placeholder="Enter number of airports"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label htmlFor="isAirportCity" className="mb-1 text-sm font-medium">
                                    Is Airport City?
                                </label>
                                <Select name="isAirportCity" id="isAirportCity" required>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select if this is an airport city?" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="true">True</SelectItem>
                                        <SelectItem value="false">False</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex flex-col">
                                <label htmlFor="countryCode" className="mb-1 text-sm font-medium">
                                    Country Code
                                </label>
                                <Input
                                    id="countryCode"
                                    name="countryCode"
                                    type="text"
                                    required
                                    defaultValue="In"
                                    placeholder="Enter Country Code"
                                />
                            </div>
                            <div className="flex flex-col md:col-span-2">
                                <label htmlFor="countryName" className="mb-1 text-sm font-medium">
                                    Country Name
                                </label>
                                <Input
                                    id="countryName"
                                    name="countryName"
                                    type="text"
                                    required
                                    defaultValue="India"
                                    placeholder="Enter Country Name"
                                />
                            </div>
                        </div>
                        <div className="pt-4">
                            <Button type="submit">Add Airport</Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
