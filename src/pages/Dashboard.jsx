import React from 'react'
import { ArrowUpRight, BarChart3, ChevronDown, FileText, Package, ShoppingCart, TrendingUp, Users, Wallet } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { useAuth } from '@/context/authContext'

// Mock Data for the Graph
const chartData = [
    { month: 'Jan', sales: 4000, expenses: 2400 },
    { month: 'Feb', sales: 3000, expenses: 1398 },
    { month: 'Mar', sales: 5000, expenses: 3800 },
    { month: 'Apr', sales: 2780, expenses: 3908 },
    { month: 'May', sales: 1890, expenses: 4800 },
    { month: 'Jun', sales: 2390, expenses: 3800 },
    { month: 'Jul', sales: 3490, expenses: 4300 },
]

const QuickLinkCard = ({ title, value, subtitle, icon: Icon }) => (
    <div className="group cursor-pointer rounded-md border bg-white p-4 transition-all duration-300 hover:scale-105 hover:shadow-md active:scale-95">
        <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 opacity-60 group-hover:opacity-100">
                <Icon size={18} className="text-orange-500" />
                <span className="text-xs font-bold tracking-wider text-gray-500 uppercase">{title}</span>
            </div>
            <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-40" />
        </div>
        <p className="text-xs text-gray-400">{subtitle}</p>
        <h3 className="mt-1 text-2xl font-bold text-gray-800">{value}</h3>
    </div>
)

export default function Dashboard() {
    const { user } = useAuth()

    if (!user) return <Navigate to="/login" replace />

    const topStats = [
        { label: "Today's Sale", value: '₹0', icon: <TrendingUp className="text-blue-500" /> },
        { label: 'Total Sales', value: '₹0', icon: <BarChart3 className="text-orange-500" /> },
        { label: 'Total Purchase', value: '₹0', icon: <ShoppingCart className="text-gray-500" /> },
        { label: 'Total Expense', value: '₹0', icon: <Wallet className="text-green-500" /> },
        { label: 'Net Profit', value: '₹39,110.50', icon: null, isProfit: true },
    ]

    return (
        <div className="min-h-screen bg-gray-50 p-6 font-sans text-gray-800">
            {/* Header */}
            <header className="mb-6 flex items-center justify-between border-b border-orange-100 pb-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-sm text-gray-500">Welcome back, {user?.name || 'Admin'}</p>
                </div>
            </header>

            {/* Top Stats Bar */}
            <div className="mb-8 grid grid-cols-1 divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:grid-cols-5 md:divide-x md:divide-y-0">
                {topStats.map((stat, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 transition-colors hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                            {stat.icon && <div className="rounded-lg bg-gray-50 p-2">{stat.icon}</div>}
                            <span className="text-sm font-medium text-gray-600">{stat.label}</span>
                        </div>
                        <span className={`font-bold ${stat.isProfit ? 'text-lg text-emerald-600' : 'text-gray-800'}`}>{stat.value}</span>
                    </div>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Sales Report Chart */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
                    <div className="mb-8 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-gray-800">Sales Report</h2>
                            <p className="text-sm text-gray-400">Monthly Credit (Sales) vs Debit (Expenses)</p>
                        </div>
                        <button className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-50">
                            Fiscal Year 2026 <ChevronDown size={16} />
                        </button>
                    </div>

                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Area name="Sales" type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                                <Area name="Expenses" type="monotone" dataKey="expenses" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Right Side: Quick Management Links */}
                <div className="flex flex-col gap-4">
                    <h2 className="text-lg font-bold text-gray-800">Inventory Overview</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                        <QuickLinkCard title="Products" value="124" subtitle="Active Items" icon={Package} />
                        <QuickLinkCard title="Suppliers" value="12" subtitle="Main Vendors" icon={Users} />
                        <QuickLinkCard title="Invoices" value="48" subtitle="Pending Review" icon={FileText} />
                    </div>
                </div>
            </div>

            {/* Bottom Row: Detailed Metrics */}
            <section className="mt-8">
                <h2 className="mb-4 text-lg font-bold text-gray-800">Quick Links</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    <QuickLinkCard title="Purchase" value="₹0" subtitle="Total Stock Value" icon={ShoppingCart} />
                    <QuickLinkCard title="Sales" value="₹0" subtitle="Total Revenue" icon={TrendingUp} />
                    <QuickLinkCard title="Expenses" value="₹0" subtitle="Operating Costs" icon={Wallet} />
                    <QuickLinkCard title="Tax" value="₹0" subtitle="GST Payable" icon={FileText} />
                    <QuickLinkCard title="Profit" value="₹39.1k" subtitle="Net Margin" icon={BarChart3} />
                </div>
            </section>
        </div>
    )
}
