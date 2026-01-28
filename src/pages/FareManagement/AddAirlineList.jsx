import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AxiosInstance } from '@/utils/api'

export default function AddAirlineList() {
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        const formData = new FormData(e.target)

        try {
            await AxiosInstance.post('/airlines', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            })

            toast.success('Airline added successfully')
            navigate('/airline-list')
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message)
        }
    }

    return (
        <div className="p-8">
            <div className="w-full space-y-8 rounded bg-white px-8 py-6 shadow-xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Add Airline</h1>
                </div>

                <form className="space-y-4" onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="grid grid-cols-2 gap-4">
                        <label>
                            <span>Name</span>
                            <Input name="name" type="text" placeholder="Name" required />
                        </label>

                        <label>
                            <span>Code</span>
                            <Input name="code" type="text" placeholder="Code" required />
                        </label>
                    </div>

                    {/*  Airline Logo Upload */}
                    <label>
                        <span>Airline Logo</span>
                        <Input name="logo" type="file" accept="image/*" required />
                    </label>

                    <Button type="submit" className="bg-main mt-2 w-fit text-white">
                        Add Airline
                    </Button>
                </form>
            </div>
        </div>
    )
}
