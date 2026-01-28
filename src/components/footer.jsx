import React from 'react'
import { Copyright } from 'lucide-react'

export default function Footer() {
    const currentYear = new Date().getFullYear()

    return (
        // <footer className="mt-auto w-full border-t border-gray-200 bg-white px-8 py-4">
        <footer className="fixed bottom-0 left-0 z-50 w-full border-t border-gray-200 bg-white px-8 py-4">
            <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 md:flex-row">
                {/* Left Side: Copyright */}
                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-500">
                    <Copyright size={14} className="text-slate-400" />
                    <span>{currentYear}</span>
                    <span className="hidden sm:inline">|</span>
                    <span>All rights reserved.</span>
                </div>

                {/* Right Side: Powered By */}
                <div className="text-sm text-slate-500">
                    <span className="opacity-70">Powered By</span> <span className="cursor-pointer font-bold text-red-600 transition-colors">Maximtrip</span>
                </div>
            </div>
        </footer>
    )
}
