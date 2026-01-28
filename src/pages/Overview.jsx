import { Outlet } from 'react-router-dom'

import Footer from '@/components/footer'

import Navbar from '../components/Navbar'
import SubNavbar from '../components/SubNavbar'

export default function Overview() {
    return (
        <div>
            <header className="w-full bg-white shadow-md">
                <Navbar />
                <SubNavbar />
            </header>
            <main className="pb-16">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}
