import { useEffect, useState } from 'react'

import { AxiosInstance } from '@/utils/api'

export default function EmailSettings() {
    const [settings, setSettings] = useState({
        user: '',
        password: '',
        emailFrom: '',
        emailName: '',
        provider: 'zoho',
    })
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    const providers = ['zoho', 'gmail', 'outlook', 'custom']

    // Fetch current settings
    useEffect(() => {
        const fetchSettings = async () => {
            setLoading(true)
            try {
                const res = await AxiosInstance.get('/email/email-settings')
                console.log(res?.settings)
                if (res?.settings) setSettings(res.settings)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchSettings()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target
        setSettings((prev) => ({ ...prev, [name]: value }))
    }

    const handleUpdate = async () => {
        setSaving(true)
        try {
            await AxiosInstance.put('/email/email-settings', settings)
            alert('Email settings updated successfully!')
        } catch (err) {
            console.error(err)
            alert('Failed to update settings.')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-8 font-semibold text-red-600">Loading email settings...</div>

    return (
        <div className="mx-auto max-w-4xl p-6">
            <h1 className="mb-4 text-2xl font-bold text-red-600">Email Setting</h1>

            <div className="rounded border border-red-200 bg-white p-6 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* User */}
                    <div className="flex flex-col">
                        <label className="mb-1 font-semibold text-red-700">User</label>
                        <input
                            type="text"
                            name="user"
                            value={settings.user}
                            onChange={handleChange}
                            className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
                        />
                    </div>

                    {/* Password */}
                    <div className="flex flex-col">
                        <label className="mb-1 font-semibold text-red-700">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={settings.password}
                            onChange={handleChange}
                            className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
                        />
                    </div>

                    {/* Email From */}
                    <div className="flex flex-col">
                        <label className="mb-1 font-semibold text-red-700">Email From</label>
                        <input
                            type="email"
                            name="emailFrom"
                            value={settings.emailFrom}
                            onChange={handleChange}
                            className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
                        />
                    </div>

                    {/* Email Name */}
                    <div className="flex flex-col">
                        <label className="mb-1 font-semibold text-red-700">Email Name</label>
                        <input
                            type="text"
                            name="emailName"
                            value={settings.emailName}
                            onChange={handleChange}
                            className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
                        />
                    </div>

                    {/* Provider */}
                    <div className="flex flex-col md:col-span-2">
                        <label className="mb-1 font-semibold text-red-700">Provider</label>
                        <select
                            name="provider"
                            value={settings.provider}
                            onChange={handleChange}
                            className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
                        >
                            {providers.map((p) => (
                                <option key={p} value={p}>
                                    {p.charAt(0).toUpperCase() + p.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Update Button */}
                <div className="mt-6 flex justify-center">
                    <button
                        onClick={handleUpdate}
                        disabled={saving}
                        className="w-full rounded bg-red-700 px-6 py-2 font-semibold text-white transition-colors hover:bg-red-700 md:w-auto"
                    >
                        {saving ? 'Updating...' : 'Update'}
                    </button>
                </div>
            </div>
        </div>
    )
}

// import { useEffect, useState } from 'react'

// import { AxiosInstance } from '@/utils/api'

// export default function EmailSettings() {
//     const [settings, setSettings] = useState({
//         user: '',
//         password: '',
//         emailFrom: '',
//         emailName: '',
//         provider: 'zoho',
//     })
//     const [loading, setLoading] = useState(false)
//     const [saving, setSaving] = useState(false)

//     const providers = ['zoho', 'gmail', 'outlook', 'custom']

//     // Fetch current settings
//     useEffect(() => {
//         const fetchSettings = async () => {
//             setLoading(true)
//             try {
//                 const res = await AxiosInstance.get('/email-settings')
//                 if (res?.data?.settings) setSettings(res.data.settings)
//             } catch (err) {
//                 console.error(err)
//             } finally {
//                 setLoading(false)
//             }
//         }
//         fetchSettings()
//     }, [])

//     const handleChange = (e) => {
//         const { name, value } = e.target
//         setSettings((prev) => ({ ...prev, [name]: value }))
//     }

//     const handleUpdate = async () => {
//         setSaving(true)
//         try {
//             await AxiosInstance.put('/email-settings', settings)
//             alert('Email settings updated successfully!')
//         } catch (err) {
//             console.error(err)
//             alert('Failed to update settings.')
//         } finally {
//             setSaving(false)
//         }
//     }

//     if (loading) return <div className="p-8 font-semibold text-red-600">Loading email settings...</div>

//     return (
//         <div className="mx-auto max-w-2xl space-y-6 rounded bg-white p-8 shadow-lg">
//             <h1 className="text-2xl font-bold text-red-600">Email Settings</h1>

//             <div className="space-y-4">
//                 <div className="flex flex-col">
//                     <label className="font-semibold text-red-700">User</label>
//                     <input
//                         type="text"
//                         name="user"
//                         value={settings.user}
//                         onChange={handleChange}
//                         className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
//                     />
//                 </div>

//                 <div className="flex flex-col">
//                     <label className="font-semibold text-red-700">Password</label>
//                     <input
//                         type="password"
//                         name="password"
//                         value={settings.password}
//                         onChange={handleChange}
//                         className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
//                     />
//                 </div>

//                 <div className="flex flex-col">
//                     <label className="font-semibold text-red-700">Email From</label>
//                     <input
//                         type="email"
//                         name="emailFrom"
//                         value={settings.emailFrom}
//                         onChange={handleChange}
//                         className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
//                     />
//                 </div>

//                 <div className="flex flex-col">
//                     <label className="font-semibold text-red-700">Email Name</label>
//                     <input
//                         type="text"
//                         name="emailName"
//                         value={settings.emailName}
//                         onChange={handleChange}
//                         className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
//                     />
//                 </div>

//                 <div className="flex flex-col">
//                     <label className="font-semibold text-red-700">Provider</label>
//                     <select
//                         name="provider"
//                         value={settings.provider}
//                         onChange={handleChange}
//                         className="rounded border px-3 py-2 focus:ring-2 focus:ring-red-300 focus:outline-none"
//                     >
//                         {providers.map((p) => (
//                             <option key={p} value={p}>
//                                 {p.charAt(0).toUpperCase() + p.slice(1)}
//                             </option>
//                         ))}
//                     </select>
//                 </div>

//                 <button onClick={handleUpdate} disabled={saving} className="w-full rounded bg-red-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-700">
//                     {saving ? 'Updating...' : 'Update Settings'}
//                 </button>
//             </div>
//         </div>
//     )
// }
