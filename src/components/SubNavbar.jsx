import React, { useState } from 'react'
import { BellRing, ChevronDown, ChevronRight, Layers, Menu, UserRoundCog, Users, UsersRound, X } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useAuth } from '@/context/authContext'
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from '@/components/ui/menubar'

export default function SubNavbar() {
    const { user } = useAuth()
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [expandedSection, setExpandedSection] = useState(null)

    const toggleSection = (section) => {
        if (expandedSection === section) {
            setExpandedSection(null)
        } else {
            setExpandedSection(section)
        }
    }

    // Shared styling for the menu triggers to match the image
    const triggerStyles = `
        flex items-center gap-2 px-4 py-2 
        text-[13px] font-medium text-gray-700 
        hover:bg-gray-50 data-[state=open]:bg-gray-100 
        transition-colors cursor-pointer border-l border-gray-200 last:border-r
    `

    const mobileTriggerStyles = `
        flex items-center justify-between w-full px-4 py-3
        text-sm font-medium text-gray-700
        hover:bg-gray-50 transition-colors cursor-pointer
        border-b border-gray-100
    `

    return (
        <>
            {/* Desktop Navigation */}
            <div className="hidden justify-end border-b border-gray-200 bg-white md:flex">
                <Menubar className="h-auto rounded-none border-none bg-transparent p-0">
                    {/* Staff Management */}
                    {user?.role === 'super-admin' && (
                        <MenubarMenu>
                            <MenubarTrigger className={triggerStyles}>
                                <Users size={16} className="text-gray-500" />
                                <span>Staff Management</span>
                                <ChevronDown size={14} className="text-gray-400" />
                            </MenubarTrigger>
                            <MenubarContent>
                                <MenubarItem>
                                    <Link to="staff-list" className="w-full">
                                        Staff List
                                    </Link>
                                </MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                    )}

                    {/* Agent/User Management */}
                    {user?.role === 'super-admin' && (
                        <MenubarMenu>
                            <MenubarTrigger className={triggerStyles}>
                                <UsersRound size={16} className="text-gray-500" />
                                <span>Agent, User Management</span>
                                <ChevronDown size={14} className="text-gray-400" />
                            </MenubarTrigger>
                            <MenubarContent>
                                <MenubarItem>
                                    <Link to="agent-list" className="w-full">
                                        Agent/User List
                                    </Link>
                                </MenubarItem>
                                <MenubarItem>
                                    <Link to="email-setting" className="w-full">
                                        Email Setting
                                    </Link>
                                </MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                    )}

                    {/* Series Management */}
                    {user?.role === 'super-admin' && (
                        <MenubarMenu>
                            <MenubarTrigger className={triggerStyles}>
                                <Layers size={16} className="text-gray-500" />
                                <span>Series Management</span>
                                <ChevronDown size={14} className="text-gray-400" />
                            </MenubarTrigger>
                            <MenubarContent>
                                <MenubarItem>
                                    <Link to="series-segment-list">Segment List</Link>
                                </MenubarItem>
                                <MenubarItem>
                                    <Link to="upcoming-fare-list">Upcoming Fare List</Link>
                                </MenubarItem>
                                <MenubarItem>
                                    <Link to="completed-fare-list">Completed Fare List</Link>
                                </MenubarItem>
                                <MenubarItem>
                                    <Link to="logs">Inventory Logs</Link>
                                </MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                    )}

                    {/* Fare Alert */}
                    <MenubarMenu>
                        <MenubarTrigger className={triggerStyles}>
                            <BellRing size={16} className="text-gray-500" />
                            <span>Fare Alert</span>
                            <ChevronDown size={14} className="text-gray-400" />
                        </MenubarTrigger>
                        <MenubarContent align="end">
                            <MenubarItem>
                                <Link to="airports">Airport List</Link>
                            </MenubarItem>
                            <MenubarItem>
                                <Link to="airline-list">Airline List</Link>
                            </MenubarItem>
                            <MenubarItem>
                                <Link to="segment-list">Fare Alert List</Link>
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                </Menubar>
            </div>

            {/* Mobile Navigation Header */}
            <div className="flex items-center justify-end border-b border-gray-200 bg-white px-4 py-3 md:hidden">
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="flex items-center gap-2 rounded-md p-2 hover:bg-gray-100">
                    {mobileMenuOpen ? <X size={20} className="text-gray-600" /> : <Menu size={20} className="text-gray-600" />}
                </button>
            </div>

            {/* Mobile Menu Overlay - Right Side */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
                    {/* Transparent background */}
                    <div className="absolute inset-0" onClick={() => setMobileMenuOpen(false)}></div>

                    {/* Slide-in menu panel */}
                    <div className="absolute top-0 right-0 h-full w-3/4 max-w-sm bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
                            <h3 className="text-lg font-semibold text-gray-800">Navigation</h3>
                            <button onClick={() => setMobileMenuOpen(false)} className="rounded-md p-2 hover:bg-gray-100">
                                <X size={20} className="text-gray-600" />
                            </button>
                        </div>

                        <div className="h-[calc(100vh-80px)] overflow-y-auto">
                            {/* Staff Management Mobile */}
                            {user?.role === 'super-admin' && (
                                <div className="border-b border-gray-100">
                                    <button className={mobileTriggerStyles} onClick={() => toggleSection('staff')}>
                                        <div className="flex items-center gap-3">
                                            <Users size={18} className="text-gray-500" />
                                            <span>Staff Management</span>
                                        </div>
                                        <ChevronRight size={16} className={`text-gray-400 transition-transform ${expandedSection === 'staff' ? 'rotate-90' : ''}`} />
                                    </button>
                                    {expandedSection === 'staff' && (
                                        <div className="pb-2 pl-12">
                                            <Link
                                                to="staff-list"
                                                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Staff List
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Agent/User Management Mobile */}
                            {user?.role === 'super-admin' && (
                                <div className="border-b border-gray-100">
                                    <button className={mobileTriggerStyles} onClick={() => toggleSection('agent')}>
                                        <div className="flex items-center gap-3">
                                            <UsersRound size={18} className="text-gray-500" />
                                            <span>Agent, User Management</span>
                                        </div>
                                        <ChevronRight size={16} className={`text-gray-400 transition-transform ${expandedSection === 'agent' ? 'rotate-90' : ''}`} />
                                    </button>
                                    {expandedSection === 'agent' && (
                                        <div className="pb-2 pl-12">
                                            <Link
                                                to="agent-list"
                                                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Agent/User List
                                            </Link>
                                            <Link
                                                to="email-setting"
                                                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Email Setting
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Series Management Mobile */}
                            {user?.role === 'super-admin' && (
                                <div className="border-b border-gray-100">
                                    <button className={mobileTriggerStyles} onClick={() => toggleSection('series')}>
                                        <div className="flex items-center gap-3">
                                            <Layers size={18} className="text-gray-500" />
                                            <span>Series Management</span>
                                        </div>
                                        <ChevronRight size={16} className={`text-gray-400 transition-transform ${expandedSection === 'series' ? 'rotate-90' : ''}`} />
                                    </button>
                                    {expandedSection === 'series' && (
                                        <div className="pb-2 pl-12">
                                            <Link
                                                to="series-segment-list"
                                                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Segment List
                                            </Link>
                                            <Link
                                                to="upcoming-fare-list"
                                                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Upcoming Fare List
                                            </Link>
                                            <Link
                                                to="completed-fare-list"
                                                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Completed Fare List
                                            </Link>
                                            <Link
                                                to="logs"
                                                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                Inventory Logs
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Fare Alert Mobile */}
                            <div className="border-b border-gray-100">
                                <button className={mobileTriggerStyles} onClick={() => toggleSection('fare')}>
                                    <div className="flex items-center gap-3">
                                        <BellRing size={18} className="text-gray-500" />
                                        <span>Fare Alert</span>
                                    </div>
                                    <ChevronRight size={16} className={`text-gray-400 transition-transform ${expandedSection === 'fare' ? 'rotate-90' : ''}`} />
                                </button>
                                {expandedSection === 'fare' && (
                                    <div className="pb-2 pl-12">
                                        <Link
                                            to="airports"
                                            className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            Airport List
                                        </Link>
                                        <Link
                                            to="airline-list"
                                            className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            Airline List
                                        </Link>
                                        <Link
                                            to="segment-list"
                                            className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            Fare Alert List
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

//for responsive

// import React from 'react'
// import { BellRing, ChevronDown, Layers, UserRoundCog, Users, UsersRound } from 'lucide-react'
// import { Link } from 'react-router-dom'

// import { useAuth } from '@/context/authContext'
// import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from '@/components/ui/menubar'

// export default function SubNavbar() {
//     const { user } = useAuth()

//     // Shared styling for the menu triggers to match the image
//     const triggerStyles = `
//         flex items-center gap-2 px-4 py-2
//         text-[13px] font-medium text-gray-700
//         hover:bg-gray-50 data-[state=open]:bg-gray-100
//         transition-colors cursor-pointer border-l border-gray-200 last:border-r
//     `

//     return (
//         <div className="flex justify-end border-b border-gray-200 bg-white">
//             <Menubar className="h-auto rounded-none border-none bg-transparent p-0">
//                 {/* Staff Management */}
//                 {user?.role === 'super-admin' && (
//                     <MenubarMenu>
//                         <MenubarTrigger className={triggerStyles}>
//                             <Users size={16} className="text-gray-500" />
//                             <span>Staff Management</span>
//                             <ChevronDown size={14} className="text-gray-400" />
//                         </MenubarTrigger>
//                         <MenubarContent>
//                             <MenubarItem>
//                                 <Link to="staff-list" className="w-full">
//                                     Staff List
//                                 </Link>
//                             </MenubarItem>
//                         </MenubarContent>
//                     </MenubarMenu>
//                 )}

//                 {/* Agent/User Management */}
//                 {user?.role === 'super-admin' && (
//                     <MenubarMenu>
//                         <MenubarTrigger className={triggerStyles}>
//                             <UsersRound size={16} className="text-gray-500" />
//                             <span>Agent, User Management</span>
//                             <ChevronDown size={14} className="text-gray-400" />
//                         </MenubarTrigger>
//                         <MenubarContent>
//                             <MenubarItem>
//                                 <Link to="agent-list" className="w-full">
//                                     Agent/User List
//                                 </Link>
//                             </MenubarItem>
//                             <MenubarItem>
//                                 <Link to="email-setting" className="w-full">
//                                     Email Setting
//                                 </Link>
//                             </MenubarItem>
//                         </MenubarContent>
//                     </MenubarMenu>
//                 )}

//                 {/* Series Management */}
//                 {user?.role === 'super-admin' && (
//                     <MenubarMenu>
//                         <MenubarTrigger className={triggerStyles}>
//                             <Layers size={16} className="text-gray-500" />
//                             <span>Series Management</span>
//                             <ChevronDown size={14} className="text-gray-400" />
//                         </MenubarTrigger>
//                         <MenubarContent>
//                             <MenubarItem>
//                                 <Link to="series-segment-list">Segment List</Link>
//                             </MenubarItem>
//                             <MenubarItem>
//                                 <Link to="upcoming-fare-list">Upcoming Fare List</Link>
//                             </MenubarItem>
//                             <MenubarItem>
//                                 <Link to="completed-fare-list">Completed Fare List</Link>
//                             </MenubarItem>
//                             <MenubarItem>
//                                 <Link to="logs">Inventory Logs</Link>
//                             </MenubarItem>
//                         </MenubarContent>
//                     </MenubarMenu>
//                 )}

//                 {/* Fare Alert */}
//                 <MenubarMenu>
//                     <MenubarTrigger className={triggerStyles}>
//                         <BellRing size={16} className="text-gray-500" />
//                         <span>Fare Alert</span>
//                         <ChevronDown size={14} className="text-gray-400" />
//                     </MenubarTrigger>
//                     <MenubarContent align="end">
//                         <MenubarItem>
//                             <Link to="airports">Airport List</Link>
//                         </MenubarItem>
//                         <MenubarItem>
//                             <Link to="airline-list">Airline List</Link>
//                         </MenubarItem>
//                         <MenubarItem>
//                             <Link to="segment-list">Fare Alert List</Link>
//                         </MenubarItem>
//                     </MenubarContent>
//                 </MenubarMenu>
//             </Menubar>
//         </div>
//     )
// }
