'use client'

import React, { useEffect, useRef, useState } from 'react'
import { saveAs } from 'file-saver'
import { Binoculars, Check, DollarSign, File, Hash, Mail, Pencil, Ticket, Upload, User, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import * as XLSX from 'xlsx-js-style'

import Pagination from '@/components/Pagination'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AxiosInstance } from '@/utils/api'

/* ===========================
   COMPLETED FARE LIST
=========================== */

export default function InventoryList() {
    const [inventoryDates, setInventoryDates] = useState([])
    const [loading, setLoading] = useState(true)
    const [expandedRow, setExpandedRow] = useState(null)
    const [users, setUsers] = useState([])
    const navigate = useNavigate()
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const limit = 10
    const [activeInventoryId, setActiveInventoryId] = useState(null)

    const [emailModalOpen, setEmailModalOpen] = useState(false)
    const [emailPassengers, setEmailPassengers] = useState([])
    const [selectedPassengers, setSelectedPassengers] = useState([])
    const [activeInventoryDateId, setActiveInventoryDateId] = useState(null)
    const [emailType, setEmailType] = useState('PASSENGER')
    const [passengerCounts, setPassengerCounts] = useState({})
    const [pnrStatuses, setPnrStatuses] = useState({})
    const [activeInventoryDate, setActiveInventoryDate] = useState(null)

    // NEW STATES FOR BULK OPERATIONS
    const [selectedInventoryDates, setSelectedInventoryDates] = useState(new Set())
    const [showBulkPassengerStatusModal, setShowBulkPassengerStatusModal] = useState(false)
    const [showBulkPassengerPriceModal, setShowBulkPassengerPriceModal] = useState(false)
    const [bulkPassengerStatus, setBulkPassengerStatus] = useState('confirmed')
    const [bulkPassengerPrice, setBulkPassengerPrice] = useState(0)
    const [bulkPassengerLoading, setBulkPassengerLoading] = useState(false)
    const [affectedPassengerCount, setAffectedPassengerCount] = useState(0)
    const [bulkStatusSeatCount, setBulkStatusSeatCount] = useState(1)

    // Search filter states
    const [originFilter, setOriginFilter] = useState('')
    const [destinationFilter, setDestinationFilter] = useState('')
    const [dateFilter, setDateFilter] = useState('')
    const [pnrFilter, setPnrFilter] = useState('')
    const [flightNumberFilter, setFlightNumberFilter] = useState('')
    const [filteredData, setFilteredData] = useState([])
    // Add these state variables
    const [uniqueOrigins, setUniqueOrigins] = useState([])
    const [uniqueDestinations, setUniqueDestinations] = useState([])

    // Extract unique cities when inventoryDates changes
    useEffect(() => {
        if (inventoryDates && Array.isArray(inventoryDates)) {
            // Get unique origin cities
            const origins = [...new Set(inventoryDates.map((item) => item.fromCity).filter(Boolean))]
            setUniqueOrigins(origins)

            // Get unique destination cities
            const destinations = [...new Set(inventoryDates.map((item) => item.toCity).filter(Boolean))]
            setUniqueDestinations(destinations)
        }
    }, [inventoryDates])

    // Function to calculate passenger counts
    const calculatePassengerCounts = (inventoryDate, passengers) => {
        if (!inventoryDate) return { sold: 0, hold: 0, available: 0 }

        const passengerList = passengers || []
        const sold = passengerList.filter((p) => p.status === 'confirmed').length
        const hold = passengerList.filter((p) => p.status === 'hold').length
        const totalSeats = inventoryDate.seats || 0
        const available = totalSeats - sold - hold

        return { sold, hold, available }
    }

    // Event handler for passenger updates
    useEffect(() => {
        const handler = (e) => {
            const { inventoryDateId, passengers } = e.detail
            const inventoryDate = inventoryDates.find((d) => d._id === inventoryDateId || d.inventoryDateId === inventoryDateId)
            const { sold, hold, available } = calculatePassengerCounts(inventoryDate, passengers)

            setPassengerCounts((prev) => ({
                ...prev,
                [inventoryDateId]: { sold, hold, available },
            }))
        }

        window.addEventListener('passengerUpdated', handler)
        return () => window.removeEventListener('passengerUpdated', handler)
    }, [inventoryDates])

    // Filter functions
    // Auto-filter function (runs whenever filter values change)
    const applyFilters = () => {
        if (!inventoryDates || !Array.isArray(inventoryDates)) return inventoryDates

        return inventoryDates.filter((item) => {
            // Origin filter - check both fromCity and fromCode
            if (originFilter && !item.fromCity?.toLowerCase().includes(originFilter.toLowerCase()) && !item.fromCode?.toLowerCase().includes(originFilter.toLowerCase())) {
                return false
            }

            // Destination filter - check both toCity and toCode
            if (
                destinationFilter &&
                !item.toCity?.toLowerCase().includes(destinationFilter.toLowerCase()) &&
                !item.toCode?.toLowerCase().includes(destinationFilter.toLowerCase())
            ) {
                return false
            }

            // Date filter - handle date comparison properly
            if (dateFilter) {
                try {
                    const filterDate = new Date(dateFilter).toDateString()
                    const itemDate = new Date(item.travelDate).toDateString()
                    if (itemDate !== filterDate) return false
                } catch (error) {
                    console.error('Date parsing error:', error)
                    return false
                }
            }

            // PNR filter
            if (pnrFilter && !item.pnr?.toLowerCase().includes(pnrFilter.toLowerCase())) {
                return false
            }

            // Flight number filter (searching airlineNumber)
            if (flightNumberFilter) {
                const search = flightNumberFilter.toLowerCase()

                const airlineValue = item.airlineNumber

                let match = false

                if (Array.isArray(airlineValue)) {
                    // If airlineNumber is an array
                    match = airlineValue.some((v) => String(v).toLowerCase().includes(search))
                } else if (airlineValue !== null && airlineValue !== undefined) {
                    // If airlineNumber is string or number
                    match = String(airlineValue).toLowerCase().includes(search)
                }

                if (!match) return false
            }

            return true
        })
    }

    // Remove handleSearch function and use auto-filtering
    useEffect(() => {
        const filtered = applyFilters()
        setFilteredData(filtered)
    }, [originFilter, destinationFilter, dateFilter, pnrFilter, flightNumberFilter, inventoryDates])

    const handleReset = () => {
        setOriginFilter('')
        setDestinationFilter('')
        setDateFilter('')
        setPnrFilter('')
        setFlightNumberFilter('')
        // Don't reset filteredData - it will auto-update via useEffect
    }

    const handleSendEmail = async (selectedPassengers, emailData) => {
        if (selectedPassengers.length === 0) {
            alert('Please select at least one passenger')
            return
        }

        const validPassengerIds = selectedPassengers.filter((p) => p._id).map((p) => p._id)

        if (!validPassengerIds.length) {
            alert('Selected passengers are not saved yet')
            return
        }

        try {
            const endpoint = emailType === 'INVOICE' ? '/passengers/email/send-invoice' : '/passengers/email/send'

            await AxiosInstance.post(endpoint, {
                inventoryId: activeInventoryId,
                inventoryDateId: activeInventoryDateId,
                passengerIds: validPassengerIds,
                emailData: emailData, // Pass the custom email data
            })

            alert(emailType === 'INVOICE' ? 'Invoice email sent successfully' : 'Email sent successfully')

            // Refresh passenger data to update email status
            const res = await AxiosInstance.get(`/passengers/${activeInventoryId}/date/${activeInventoryDateId}/passengers`)
            setEmailPassengers(normalizePassengers(res))

            setEmailModalOpen(false)
            setSelectedPassengers([])
            setEmailType('PASSENGER')
        } catch (err) {
            console.error(err)
            alert(err.response?.data?.message || 'Email failed')
        }
    }

    // Function to handle PNR status click
    const handlePnrStatusClick = async (inventoryDateId) => {
        const currentStatus = pnrStatuses[inventoryDateId] || 'available'
        const statusOrder = ['available', 'uploaded', 'booked']
        const nextStatus = statusOrder[(statusOrder.indexOf(currentStatus) + 1) % statusOrder.length]

        // Instant UI update
        setPnrStatuses((prev) => ({
            ...prev,
            [inventoryDateId]: nextStatus,
        }))

        try {
            await AxiosInstance.put(`/series/date/${inventoryDateId}/pnr-status`, { pnrStatus: nextStatus })
        } catch (err) {
            console.error(err)
            alert('Failed to update PNR status')
        }
    }

    // Function to render the PNR status icon
    const renderPnrStatusIcon = (status) => {
        switch (status) {
            case 'booked':
                return <Check size={24} className="bg-green-500 text-white" />
            case 'uploaded':
                return <Upload size={24} className="bg-blue-500 text-white" />
            case 'available':
            default:
                return <X size={24} className="bg-red-500 text-white" />
        }
    }

    // Function for tooltip text
    const getPnrStatusTooltip = (status) => {
        switch (status) {
            case 'booked':
                return 'PNR Booked'
            case 'uploaded':
                return 'PNR Uploaded'
            case 'available':
            default:
                return 'Booking Available'
        }
    }

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await AxiosInstance.get('/users')
                setUsers(res.data?.users || [])
            } catch (err) {
                console.error('Failed to fetch users', err)
            }
        }
        fetchUsers()
    }, [])

    // Updated fetchInventoryDates function to calculate initial passenger counts
    useEffect(() => {
        const fetchInventoryDates = async () => {
            try {
                setLoading(true)
                const res = await AxiosInstance.get(`/series/inventory/completed-list`)
                const data = res.data || []
                setInventoryDates(data)
                setTotalPages(res.data?.count || 1)

                // Calculate initial passenger counts and PNR statuses
                if (Array.isArray(data)) {
                    const initialCounts = {}
                    const initialStatuses = {}

                    // Fetch passenger counts for each inventory date
                    const countPromises = data.map(async (item) => {
                        try {
                            const passengerRes = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)
                            const passengers = normalizePassengers(passengerRes)

                            const sold = passengers.filter((p) => p.status === 'confirmed').length
                            const hold = passengers.filter((p) => p.status === 'hold').length
                            const totalSeats = item.seats || 0
                            const available = totalSeats - sold - hold

                            initialCounts[item.inventoryDateId] = { sold, hold, available }

                            // Initialize PNR status from the item
                            initialStatuses[item.inventoryDateId] = item.pnrStatus || item.pnr_status || item.pnrStatuses || 'available'
                        } catch (err) {
                            console.error(`Failed to fetch passengers for ${item.inventoryDateId}:`, err)
                            // Use default values if fetch fails
                            initialCounts[item.inventoryDateId] = {
                                sold: item.sold || 0,
                                hold: item.hold || 0,
                                available: (item.seats || 0) - (item.sold || 0) - (item.hold || 0),
                            }

                            // Initialize PNR status with default
                            initialStatuses[item.inventoryDateId] = 'available'
                        }
                    })

                    await Promise.all(countPromises)
                    setPassengerCounts(initialCounts)
                    setPnrStatuses(initialStatuses)
                }
            } catch (error) {
                console.error('Fetch Inventory Dates Error:', error)
                setInventoryDates([])
            } finally {
                setLoading(false)
            }
        }
        fetchInventoryDates()
    }, [page])

    const normalizePassengers = (res) => {
        if (Array.isArray(res.data)) return res.data
        if (Array.isArray(res.data?.data)) return res.data.data
        return []
    }

    const toggleRow = (rowId) => {
        setExpandedRow((prev) => (prev === rowId ? null : rowId))
    }

    // NEW: Handle inventory date selection
    const handleSelectInventoryDate = (inventoryDateId, isSelected) => {
        const newSelected = new Set(selectedInventoryDates)
        if (isSelected) {
            newSelected.add(inventoryDateId)
        } else {
            newSelected.delete(inventoryDateId)
        }
        setSelectedInventoryDates(newSelected)
    }

    // NEW: Select all inventory dates
    const handleSelectAllInventoryDates = (e) => {
        if (e.target.checked && inventoryDates?.length > 0) {
            const allIds = inventoryDates.map((date) => date.inventoryDateId).filter((id) => id)
            setSelectedInventoryDates(new Set(allIds))
        } else {
            setSelectedInventoryDates(new Set())
        }
    }

    // NEW: Check if all inventory dates are selected
    const isAllInventoryDatesSelected = () => {
        return inventoryDates?.length > 0 && selectedInventoryDates.size === inventoryDates.length
    }

    // NEW: Check if any inventory date is selected
    const hasSelectedInventoryDates = selectedInventoryDates.size > 0

    // NEW: Count total seats for selected inventory dates
    const countTotalSeatsForSelectedDates = () => {
        if (!hasSelectedInventoryDates || !inventoryDates) return 0

        let totalSeats = 0
        Array.from(selectedInventoryDates).forEach((dateId) => {
            const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
            if (inventoryDate) {
                totalSeats += inventoryDate.seats || 0
            }
        })
        return totalSeats
    }

    // NEW: Get available seats for status update
    const getAvailableSeatsForSelectedDates = () => {
        if (!hasSelectedInventoryDates || !inventoryDates) return 0

        let availableSeats = 0
        Array.from(selectedInventoryDates).forEach((dateId) => {
            const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
            if (inventoryDate) {
                const totalSeats = inventoryDate.seats || 0
                const { sold = 0, hold = 0 } = passengerCounts[dateId] || {}
                availableSeats += totalSeats - sold - hold
            }
        })
        return availableSeats
    }

    // NEW: Bulk update passenger price for ALL seat rows (including empty)
    const handleBulkPassengerPriceUpdate = async () => {
        if (!hasSelectedInventoryDates) {
            alert('Please select at least one inventory date')
            return
        }

        if (!bulkPassengerPrice || bulkPassengerPrice <= 0) {
            alert('Please enter a valid price')
            return
        }

        setBulkPassengerLoading(true)
        try {
            const totalUpdated = []

            for (const inventoryDateId of Array.from(selectedInventoryDates)) {
                try {
                    // Get inventory date details
                    const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === inventoryDateId)
                    if (!inventoryDate) continue

                    // Get current passengers for this inventory date
                    const res = await AxiosInstance.get(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDateId}/passengers`)
                    const existingPassengers = normalizePassengers(res)

                    const totalSeats = inventoryDate.seats || 0

                    // First, update existing passengers
                    const existingUpdates = existingPassengers
                        .filter((p) => p._id)
                        .map(async (passenger) => {
                            const updatedPassenger = {
                                ...passenger,
                                price: bulkPassengerPrice,
                            }
                            await AxiosInstance.put(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDateId}/passengers/${passenger._id}`, updatedPassenger)
                            return passenger._id
                        })

                    const existingIds = await Promise.all(existingUpdates)
                    totalUpdated.push(...existingIds)

                    // Create empty passengers for remaining seats
                    const currentPassengerCount = existingPassengers.length
                    if (currentPassengerCount < totalSeats) {
                        for (let i = currentPassengerCount; i < totalSeats; i++) {
                            const seatNumber = currentPassengerCount + i + 1
                            const emptyPassenger = {
                                type: 'adult',
                                title: 'Mr',
                                firstName: '',
                                lastName: '',
                                price: bulkPassengerPrice,
                                seat: `A${seatNumber}`,
                                status: 'backend',
                                emailStatus: 'pending',
                                refId: `AMT${seatNumber}`,
                            }

                            try {
                                const response = await AxiosInstance.post(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDateId}/passengers`, emptyPassenger)
                                if (response.data?._id) {
                                    totalUpdated.push(response.data._id)
                                }
                            } catch (err) {
                                console.error(`Failed to create empty passenger for seat ${emptyPassenger.seat}:`, err)
                            }
                        }
                    }
                } catch (err) {
                    console.error(`Failed to update passengers for date ${inventoryDateId}:`, err)
                }
            }

            alert(`Updated/Created price for ${totalUpdated.length} seat(s) to ₹${bulkPassengerPrice} across ${selectedInventoryDates.size} inventory date(s)`)
            setShowBulkPassengerPriceModal(false)

            // Clear selections
            setSelectedInventoryDates(new Set())

            // Refresh data
            const res = await AxiosInstance.get(`/series/inventory/completed-list`)
            setInventoryDates(res.data || [])

            // Update passenger counts
            const newCounts = { ...passengerCounts }
            Array.from(selectedInventoryDates).forEach((dateId) => {
                const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
                if (inventoryDate) {
                    newCounts[dateId] = calculatePassengerCounts(inventoryDate, [])
                }
            })
            setPassengerCounts(newCounts)
        } catch (error) {
            console.error('Bulk price update failed:', error)
            alert('Failed to update prices')
        } finally {
            setBulkPassengerLoading(false)
        }
    }

    // NEW: Bulk update passenger status for specific number of seats
    const handleBulkPassengerStatusUpdate = async () => {
        if (!hasSelectedInventoryDates) {
            alert('Please select at least one inventory date')
            return
        }

        if (!bulkStatusSeatCount || bulkStatusSeatCount <= 0) {
            alert('Please enter a valid number of seats')
            return
        }

        const availableSeats = getAvailableSeatsForSelectedDates()
        if (bulkStatusSeatCount > availableSeats) {
            alert(`Only ${availableSeats} seats are available for status update`)
            return
        }

        setBulkPassengerLoading(true)
        try {
            let seatsRemaining = bulkStatusSeatCount
            const totalUpdated = []

            // Process inventory dates in chronological order
            const sortedDates = Array.from(selectedInventoryDates)
                .map((dateId) => inventoryDates.find((d) => d.inventoryDateId === dateId))
                .filter((date) => date)
                .sort((a, b) => new Date(a.travelDate) - new Date(b.travelDate))

            for (const inventoryDate of sortedDates) {
                if (seatsRemaining <= 0) break

                try {
                    // Get current passengers for this inventory date
                    const res = await AxiosInstance.get(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers`)
                    const existingPassengers = normalizePassengers(res)

                    const totalSeats = inventoryDate.seats || 0
                    const currentPassengerCount = existingPassengers.length
                    const availableSlots = totalSeats - currentPassengerCount

                    // First, update existing passengers if needed
                    if (seatsRemaining > 0 && existingPassengers.length > 0) {
                        const existingUpdates = existingPassengers
                            .slice(0, Math.min(seatsRemaining, existingPassengers.length))
                            .map(async (passenger) => {
                                if (passenger._id) {
                                    const updatedPassenger = {
                                        ...passenger,
                                        status: bulkPassengerStatus,
                                    }
                                    await AxiosInstance.put(
                                        `/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers/${passenger._id}`,
                                        updatedPassenger
                                    )
                                    seatsRemaining--
                                    return passenger._id
                                }
                                return null
                            })
                            .filter((p) => p !== null)

                        const existingIds = await Promise.all(existingUpdates)
                        totalUpdated.push(...existingIds)
                    }

                    // Then create new passengers for remaining seats
                    if (seatsRemaining > 0 && availableSlots > 0) {
                        const seatsToCreate = Math.min(seatsRemaining, availableSlots)

                        for (let i = 0; i < seatsToCreate; i++) {
                            const seatNumber = currentPassengerCount + i + 1
                            const newPassenger = {
                                type: 'adult',
                                title: 'Mr',
                                firstName: '',
                                lastName: '',
                                price: inventoryDate.basePrice || 0,
                                seat: `A${seatNumber}`,
                                status: bulkPassengerStatus,
                                emailStatus: 'pending',
                                refId: `AMT${seatNumber}`,
                            }

                            try {
                                const response = await AxiosInstance.post(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers`, newPassenger)
                                if (response.data?._id) {
                                    totalUpdated.push(response.data._id)
                                    seatsRemaining--
                                }
                            } catch (err) {
                                console.error(`Failed to create passenger for seat ${newPassenger.seat}:`, err)
                            }
                        }
                    }
                } catch (err) {
                    console.error(`Failed to update passengers for date ${inventoryDate.inventoryDateId}:`, err)
                }
            }

            // Update local passenger counts
            const newPassengerCounts = { ...passengerCounts }
            Array.from(selectedInventoryDates).forEach((dateId) => {
                const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
                if (inventoryDate) {
                    const { sold, hold, available } = calculatePassengerCounts(inventoryDate, [])
                    newPassengerCounts[dateId] = { sold, hold, available }
                }
            })
            setPassengerCounts(newPassengerCounts)

            alert(`Updated status for ${totalUpdated.length} seat(s) to "${bulkPassengerStatus}" across ${selectedInventoryDates.size} inventory date(s)`)
            setShowBulkPassengerStatusModal(false)

            // Clear selections and reset seat count
            setSelectedInventoryDates(new Set())
            setBulkStatusSeatCount(1)

            // Refresh data
            const res = await AxiosInstance.get(`/series/inventory/completed-list`)
            setInventoryDates(res.data || [])
        } catch (error) {
            console.error('Bulk passenger status update failed:', error)
            alert('Failed to update passenger statuses')
        } finally {
            setBulkPassengerLoading(false)
        }
    }

    // NEW: Open bulk status modal
    const openBulkPassengerStatusModal = () => {
        const availableSeats = getAvailableSeatsForSelectedDates()
        setAffectedPassengerCount(availableSeats)
        setBulkStatusSeatCount(Math.min(1, availableSeats))
        setShowBulkPassengerStatusModal(true)
    }

    // NEW: Open bulk price modal
    const openBulkPassengerPriceModal = () => {
        const totalSeats = countTotalSeatsForSelectedDates()
        setAffectedPassengerCount(totalSeats)
        // Set default price to first selected inventory's base price
        const firstDate = inventoryDates.find((d) => selectedInventoryDates.has(d.inventoryDateId))
        setBulkPassengerPrice(firstDate?.basePrice || 0)
        setShowBulkPassengerPriceModal(true)
    }

    if (loading) return <div className="p-6">Loading completed fares...</div>

    const generateExcel = async (inventoryDate) => {
        try {
            const res = await AxiosInstance.get(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers`)
            const passengers = normalizePassengers(res)

            if (!passengers.length) {
                alert('No passengers found')
                return
            }

            // Calculate passenger counts
            let sold = 0,
                hold = 0,
                totalInfants = 0,
                totalInfantPrice = 0
            passengers.forEach((p) => {
                if (p.status === 'confirmed') sold++
                if (p.status === 'hold') hold++

                // Count infants
                if (p.infant && p.infant.firstName) {
                    totalInfants++
                    totalInfantPrice += Number(p.infant.price) || 0
                }
            })

            const totalSeats = inventoryDate.seats || 0
            const available = totalSeats - sold - hold

            const ws = {}
            const colors = {
                primary: '1E293B',
                secondary: '64748B',
                border: 'E2E8F0',
                rowAlt: 'F8FAFC',
                white: 'FFFFFF',
            }

            const styleHeaderMain = {
                font: { bold: true, sz: 20, color: { rgb: colors.primary } },
                alignment: { horizontal: 'center', vertical: 'center' },
            }

            const styleTableHead = {
                font: { bold: true, color: { rgb: colors.white }, sz: 11 },
                fill: { fgColor: { rgb: colors.primary } },
                alignment: { horizontal: 'center', vertical: 'center' },
                border: {
                    top: { style: 'thin', color: { rgb: colors.primary } },
                    bottom: { style: 'thin', color: { rgb: colors.primary } },
                },
            }

            const styleDataCell = (isAlt) => ({
                font: { sz: 10, color: { rgb: '334155' } },
                fill: { fgColor: { rgb: isAlt ? colors.rowAlt : colors.white } },
                alignment: { vertical: 'center', horizontal: 'left', indent: 1 },
                border: { bottom: { style: 'thin', color: { rgb: colors.border } } },
            })

            const styleInfantRow = (isAlt) => ({
                font: { sz: 9, color: { rgb: 'DC2626' }, italic: true },
                fill: { fgColor: { rgb: isAlt ? 'FEE2E2' : 'FEF2F2' } },
                alignment: { vertical: 'center', horizontal: 'left', indent: 3 },
                border: { bottom: { style: 'thin', color: { rgb: colors.border } } },
            })

            ws['A1'] = { v: 'COMPLETED FARE - PASSENGER MANIFEST REPORT', s: styleHeaderMain }
            ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }]

            // Metadata Block (Top Left)
            const metadata = [
                ['AIRLINE', `${inventoryDate.airlineName} (${inventoryDate.airlineCode}-${inventoryDate.airlineNumber})`],
                ['SECTOR', `${inventoryDate.fromCity} (${inventoryDate.fromCode}) ➔ ${inventoryDate.toCity} (${inventoryDate.toCode})`],
                ['TRAVEL DATE', new Date(inventoryDate.travelDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })],
                ['PNR STATUS', inventoryDate.pnr || 'NOT ASSIGNED'],
                ['FARE ID', inventoryDate.fareId || 'N/A'],
            ]

            metadata.forEach((row, i) => {
                ws[`A${i + 3}`] = { v: row[0], s: { font: { bold: true, color: { rgb: colors.secondary }, sz: 9 } } }
                ws[`B${i + 3}`] = { v: row[1], s: { font: { bold: true, color: { rgb: '000000' } } } }
            })

            // Table Headers (Row 9 - after metadata)
            const headers = ['S.NO', 'SEAT', 'PASSENGER NAME', 'TYPE', 'PRICE', 'STATUS', 'EMAIL', 'REF ID', 'INFANT NAME', 'INFANT DOB']
            const startRow = metadata.length + 5 // Adjust based on metadata rows

            headers.forEach((h, i) => {
                ws[XLSX.utils.encode_cell({ r: startRow, c: i })] = { v: h, s: styleTableHead }
            })

            // Data Rows
            let rowIndex = startRow + 1

            passengers.forEach((p, idx) => {
                const isAlt = idx % 2 !== 0
                const currentStyle = styleDataCell(isAlt)
                const infantStyle = styleInfantRow(isAlt)

                // Adult/Child Passenger Row
                const passengerName = `${p.title} ${p.firstName} ${p.lastName}`.toUpperCase()
                const passengerType = p.type.toUpperCase()

                // Check if passenger has infant
                const hasInfant = p.infant && p.infant.firstName && p.infant.dob

                const rowData = [
                    idx + 1,
                    p.seat || '-',
                    passengerName,
                    passengerType,
                    Number(p.price),
                    p.status.toUpperCase(),
                    p.emailStatus.toUpperCase(),
                    p.refId || '-',
                    hasInfant ? `${p.infant.title} ${p.infant.firstName} ${p.infant.lastName || ''}`.toUpperCase() : '-',
                    hasInfant ? (p.infant.dob ? new Date(p.infant.dob).toLocaleDateString('en-GB') : '-') : '-',
                ]

                rowData.forEach((val, c) => {
                    ws[XLSX.utils.encode_cell({ r: rowIndex, c: c })] = {
                        v: val,
                        t: typeof val === 'number' ? 'n' : 's',
                        z: c === 4 ? '₹#,##0.00' : undefined,
                        s: currentStyle,
                    }
                })

                rowIndex++

                // Add infant price row if infant exists
                if (hasInfant && p.infant.price) {
                    const infantPriceRow = ['', '', `(Infant attached to ${passengerName})`, 'INFANT', Number(p.infant.price), 'INCLUDED', '', '', '', '']

                    infantPriceRow.forEach((val, c) => {
                        ws[XLSX.utils.encode_cell({ r: rowIndex, c: c })] = {
                            v: val,
                            t: typeof val === 'number' ? 'n' : 's',
                            z: c === 4 ? '₹#,##0.00' : undefined,
                            s: infantStyle,
                        }
                    })

                    rowIndex++
                }
            })

            // Calculate total adult/child price
            const totalPassengerPrice = passengers.reduce((sum, p) => sum + (Number(p.price) || 0), 0)

            // Summary Dashboard (Bottom Right)
            const sRow = rowIndex + 2
            const summary = [
                ['TOTAL CAPACITY', totalSeats],
                ['CONFIRMED', sold],
                ['ON HOLD', hold],
                ['VACANT SEATS', available],
                ['TOTAL INFANTS', totalInfants],
                ['TOTAL INFANT PRICE', totalInfantPrice],
                ['TOTAL PASSENGER PRICE', totalPassengerPrice],
                ['GRAND TOTAL PRICE', totalPassengerPrice + totalInfantPrice],
            ]

            summary.forEach((item, i) => {
                ws[`G${sRow + i}`] = {
                    v: item[0],
                    s: {
                        font: {
                            bold: true,
                            color: { rgb: colors.secondary },
                        },
                        alignment: { horizontal: 'right' },
                    },
                }
                ws[`H${sRow + i}`] = {
                    v: item[1],
                    s: {
                        font: {
                            bold: true,
                            sz: 11,
                        },
                        alignment: { horizontal: 'right' },
                        fill: {
                            fgColor: {
                                rgb:
                                    i === 3
                                        ? 'DCFCE7' // Vacant seats - green tint
                                        : i === 4
                                          ? 'FEF3C7' // Infants count - yellow tint
                                          : i === 5
                                            ? 'FCE7F3' // Infant price - pink tint
                                            : i === 6
                                              ? 'DBEAFE' // Passenger price - blue tint
                                              : i === 7
                                                ? 'BBF7D0' // Grand total - bright green tint
                                                : 'F1F5F9', // Default - light gray
                            },
                        },
                    },
                }
            })

            // Column widths
            ws['!cols'] = [
                { wch: 6 }, // S.NO
                { wch: 10 }, // SEAT
                { wch: 30 }, // PASSENGER NAME
                { wch: 10 }, // TYPE
                { wch: 12 }, // PRICE
                { wch: 15 }, // STATUS
                { wch: 15 }, // EMAIL
                { wch: 18 }, // REF ID
                { wch: 25 }, // INFANT NAME
                { wch: 15 }, // INFANT DOB
            ]

            const lastRow = sRow + summary.length
            ws['!ref'] = `A1:J${lastRow}`

            const wb = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(wb, ws, 'Completed_Manifest')

            const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array', cellStyles: true })

            // Format filename: Completed-PNR-FAREID-DATE
            const pnr = inventoryDate.pnr ? inventoryDate.pnr.trim().replace(/\s+/g, '-') : 'NO-PNR'
            const fareId = inventoryDate.fareId ? inventoryDate.fareId.trim().replace(/\s+/g, '-') : 'NO-FAREID'
            const travelDate = new Date(inventoryDate.travelDate).toISOString().split('T')[0].replace(/-/g, '')
            const airlineCode = inventoryDate.airlineCode ? inventoryDate.airlineCode.trim() : ''

            saveAs(
                new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
                `Completed-${airlineCode}-${pnr}-${fareId}-${travelDate}.xlsx`
            )
        } catch (err) {
            console.error(err)
            alert('Failed to generate premium Excel report.')
        }
    }

    return (
        <div className="p-4 md:p-6">
            <div className="w-full space-y-8 rounded bg-white px-4 py-6 shadow-xl md:px-8">
                <h1 className="mb-4 text-xl font-bold md:text-2xl">Completed Fare List</h1>

                {/* COMPACT SEARCH/FILTER SECTION */}
                <div className="mb-6 rounded-lg border bg-white p-4 shadow-sm">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center">
                        <div className="flex items-center gap-2 text-gray-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path
                                    fillRule="evenodd"
                                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span className="text-sm font-medium">Filters</span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                            {/* Origin City with Datalist */}
                            <div>
                                <input
                                    type="text"
                                    list="originCities"
                                    placeholder="Origin City"
                                    value={originFilter}
                                    onChange={(e) => setOriginFilter(e.target.value)}
                                    className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                />
                                <datalist id="originCities">
                                    {uniqueOrigins.map((city, index) => (
                                        <option key={`origin-${index}`} value={city} />
                                    ))}
                                </datalist>
                            </div>

                            {/* Destination City with Datalist */}
                            <div>
                                <input
                                    type="text"
                                    list="destinationCities"
                                    placeholder="Destination City"
                                    value={destinationFilter}
                                    onChange={(e) => setDestinationFilter(e.target.value)}
                                    className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                />
                                <datalist id="destinationCities">
                                    {uniqueDestinations.map((city, index) => (
                                        <option key={`dest-${index}`} value={city} />
                                    ))}
                                </datalist>
                            </div>

                            {/* Travel Date */}
                            <div>
                                <input
                                    type="date"
                                    value={dateFilter}
                                    onChange={(e) => setDateFilter(e.target.value)}
                                    className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            {/* PNR */}
                            <div>
                                <input
                                    type="text"
                                    placeholder="PNR"
                                    value={pnrFilter}
                                    onChange={(e) => setPnrFilter(e.target.value)}
                                    className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            {/* Flight Number (Airline Number) */}
                            <div>
                                <input
                                    type="text"
                                    placeholder="Flight No."
                                    value={flightNumberFilter}
                                    onChange={(e) => setFlightNumberFilter(e.target.value)}
                                    className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            {/* Reset Button Only (No Search Button needed for auto-filter) */}
                            <div>
                                <button
                                    onClick={handleReset}
                                    className="w-full rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:outline-none"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Show active filter count */}
                    <div className="mt-2 text-xs text-gray-500">
                        Showing {(filteredData.length > 0 ? filteredData : inventoryDates).length} of {inventoryDates.length} results
                        {(originFilter || destinationFilter || dateFilter || pnrFilter || flightNumberFilter) && <span className="ml-2 text-blue-600">(Filters active)</span>}
                    </div>
                </div>

                {/* NEW: Bulk Actions Toolbar for Inventory */}
                {(hasSelectedInventoryDates || inventoryDates?.length > 0) && (
                    <div className="mb-4 rounded-lg border bg-blue-50 p-3">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="select-all-inventory"
                                        checked={isAllInventoryDatesSelected()}
                                        onChange={handleSelectAllInventoryDates}
                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor="select-all-inventory" className="text-sm font-medium text-gray-700">
                                        Select All ({selectedInventoryDates.size} selected)
                                    </label>
                                </div>

                                {hasSelectedInventoryDates && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            onClick={openBulkPassengerStatusModal}
                                            className="flex items-center gap-1 rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                                        >
                                            <Hash size={14} />
                                            <span className="hidden md:inline">Update Status ({selectedInventoryDates.size})</span>
                                            <span className="md:hidden">Status</span>
                                        </button>
                                        <button
                                            onClick={openBulkPassengerPriceModal}
                                            className="flex items-center gap-1 rounded bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-700"
                                        >
                                            <DollarSign size={14} />
                                            <span className="hidden md:inline">Update Price ({selectedInventoryDates.size})</span>
                                            <span className="md:hidden">Price</span>
                                        </button>
                                        <button
                                            onClick={() => setSelectedInventoryDates(new Set())}
                                            className="rounded bg-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-400"
                                        >
                                            Clear
                                        </button>
                                    </div>
                                )}
                            </div>

                            {hasSelectedInventoryDates && (
                                <div className="text-sm font-medium text-blue-700">
                                    <div className="flex flex-wrap gap-2">
                                        <span>{selectedInventoryDates.size} inventory date(s)</span>
                                        <span className="text-gray-600">
                                            ({countTotalSeatsForSelectedDates()} seats, {getAvailableSeatsForSelectedDates()} available)
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Desktop Table View */}
                <div className="hidden overflow-x-auto border bg-white shadow-md md:block">
                    <Table>
                        <TableHeader>
                            <TableRow className="pointer-events-none border-t border-b border-gray-300 bg-gray-200">
                                <TableHead className="w-12 border-r border-gray-300 px-4 py-3 text-center text-base font-bold">Select</TableHead>
                                <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">FareId</TableHead>
                                <TableHead className="border-r border-gray-300 px-2 py-3 text-base font-bold">Sector</TableHead>
                                <TableHead className="border-r border-gray-300 px-2 py-3 text-base font-bold">Airline</TableHead>
                                <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">Travel Date</TableHead>
                                <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">Seats</TableHead>
                                <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">Hold</TableHead>
                                <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">Sold</TableHead>
                                <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">Available</TableHead>
                                <TableHead className="border-r border-gray-300 px-4 py-3 text-center text-base font-bold">PNR</TableHead>
                                <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Status</TableHead>
                                <TableHead className="border-gray-300 px-2 py-3 text-base font-bold">Action</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {(!inventoryDates || inventoryDates.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={12} className="text-center">
                                        No completed fares found
                                    </TableCell>
                                </TableRow>
                            )}

                            {(filteredData.length > 0 ? filteredData : inventoryDates).map((item, index) => {
                                const totalSeats = item.seats || 0
                                const { sold = 0, hold = 0, available = 0 } = passengerCounts[item.inventoryDateId] || {}

                                const uniqueKey = item.inventoryDateId ? `${item.inventoryDateId}-${index}` : `row-${index}`
                                const pnrStatus = pnrStatuses[item.inventoryDateId] || 'available'
                                const isSelected = selectedInventoryDates.has(item.inventoryDateId)

                                return (
                                    <React.Fragment key={`${uniqueKey}-fragment`}>
                                        <TableRow className={`hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}>
                                            {/* Checkbox Cell */}
                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={(e) => handleSelectInventoryDate(item.inventoryDateId, e.target.checked)}
                                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                />
                                            </TableCell>

                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center font-semibold">{item.fareId}</TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3">
                                                <span className="font-bold">{item.fromCity}</span> ({item.departTime}) → <span className="font-bold">{item.toCity}</span> (
                                                {item.arriveTime})
                                            </TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3">
                                                <span className="font-semibold text-blue-700">{item.airlineName}</span> -{item.airlineCode}- {item.airlineNumber}
                                            </TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center font-semibold text-red-600">
                                                {new Date(item.travelDate).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                                            </TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
                                                <span className="border-2 border-gray-300 px-4 py-1 shadow-md">{totalSeats}</span>
                                            </TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center text-orange-600">
                                                <span className="border-2 border-gray-300 px-4 py-1 shadow-md">{hold}</span>
                                            </TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center text-blue-600">
                                                <span className="border-2 border-gray-300 px-4 py-1 shadow-md">{sold}</span>
                                            </TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center font-bold text-green-600">
                                                <span className="border-2 border-gray-300 px-4 py-1 shadow-md">{available}</span>
                                            </TableCell>
                                            <TableCell className="border-r border-gray-300 px-2 py-3 text-center font-bold text-orange-600">
                                                <span className="border-2 border-gray-300 px-2 py-1 shadow-md">{item.pnr}</span>
                                            </TableCell>

                                            <TableCell className="border-r border-gray-300 px-4 py-3 text-center">
                                                <button
                                                    onClick={() => handlePnrStatusClick(item.inventoryDateId)}
                                                    className="group relative cursor-pointer rounded p-1 transition-colors hover:bg-gray-100"
                                                    title={getPnrStatusTooltip(pnrStatus)}
                                                >
                                                    {renderPnrStatusIcon(pnrStatus)}
                                                </button>
                                            </TableCell>

                                            <TableCell>
                                                <div className="flex items-center border border-yellow-300">
                                                    <button
                                                        className="cursor-pointer border p-1 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
                                                        onClick={() => toggleRow(item.inventoryDateId)}
                                                        title="Passenger details"
                                                    >
                                                        <User size={18} />
                                                    </button>

                                                    <button
                                                        className="cursor-pointer border border-blue-200 bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
                                                        title="Send Email"
                                                        onClick={async () => {
                                                            try {
                                                                const res = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)
                                                                setEmailPassengers(normalizePassengers(res))
                                                                setSelectedPassengers([])
                                                                setActiveInventoryId(item.inventoryId)
                                                                setActiveInventoryDateId(item.inventoryDateId)
                                                                setActiveInventoryDate(item) // Store the inventory date object
                                                                setEmailType('PASSENGER')
                                                                setEmailModalOpen(true)
                                                            } catch (err) {
                                                                alert('Failed to load passengers')
                                                            }
                                                        }}
                                                    >
                                                        <Mail size={18} />
                                                    </button>

                                                    <button
                                                        className="cursor-pointer border border-green-200 bg-green-50 p-1 text-green-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
                                                        title="Download Excel"
                                                        onClick={() => generateExcel(item)}
                                                    >
                                                        <File size={18} />
                                                    </button>
                                                    <button
                                                        className="cursor-pointer border border-blue-200 bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
                                                        title="Send Invoice"
                                                        onClick={async () => {
                                                            try {
                                                                const res = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)

                                                                setEmailPassengers(normalizePassengers(res))
                                                                setSelectedPassengers([])
                                                                setActiveInventoryId(item.inventoryId)
                                                                setActiveInventoryDateId(item.inventoryDateId)
                                                                setActiveInventoryDate(item) // Store the inventory date object
                                                                setEmailType('INVOICE')
                                                                setEmailModalOpen(true)
                                                            } catch (err) {
                                                                alert('Failed to load passengers')
                                                            }
                                                        }}
                                                    >
                                                        <Ticket size={18} />
                                                    </button>

                                                    <button
                                                        className="cursor-pointer border border-blue-200 bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
                                                        title="Create Log"
                                                        onClick={async () => {
                                                            try {
                                                                const res = await AxiosInstance.post('/logs/create', {
                                                                    inventoryId: item.inventoryId,
                                                                    inventoryDateId: item.inventoryDateId,
                                                                    action: 'COMPLETED_INVENTORY_VIEW',
                                                                })
                                                                const logId = res.logId
                                                                navigate(`/logs/${logId}`)
                                                                alert('Log created successfully')
                                                            } catch (err) {
                                                                console.error(err)
                                                                alert('Failed to create log')
                                                            }
                                                        }}
                                                    >
                                                        <Binoculars size={18} />
                                                    </button>

                                                    <button
                                                        className="cursor-pointer border bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
                                                        title="Edit Inventory"
                                                        onClick={() => {
                                                            navigate(`/series-segment-list/edit-inventory/${item.inventoryId}`)
                                                        }}
                                                    >
                                                        <Pencil size={18} />
                                                    </button>
                                                </div>
                                            </TableCell>
                                        </TableRow>

                                        {expandedRow === item.inventoryDateId && (
                                            <TableRow className="bg-yellow-50">
                                                <TableCell colSpan={12} className="p-0">
                                                    <PassengerList
                                                        key={`${item._id}-plist`}
                                                        inventoryId={item.inventoryId}
                                                        inventoryDateId={item.inventoryDateId}
                                                        totalSeats={totalSeats}
                                                        basePrice={item.basePrice}
                                                        users={users}
                                                        // ADD THESE PROPS:
                                                        inventory={item} // Pass the entire inventory item
                                                        inventoryDate={item} // Pass as inventoryDate too (since your data has everything in one object)
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </React.Fragment>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>

                {/* Mobile Card View */}
                <div className="space-y-4 md:hidden">
                    {!inventoryDates || inventoryDates.length === 0 ? (
                        <div className="rounded-lg border p-4 text-center text-gray-500">No completed fares found</div>
                    ) : (
                        (filteredData.length > 0 ? filteredData : inventoryDates).map((item, index) => {
                            const totalSeats = item.seats || 0
                            const { sold = 0, hold = 0, available = 0 } = passengerCounts[item.inventoryDateId] || {}
                            const pnrStatus = pnrStatuses[item.inventoryDateId] || 'available'
                            const isSelected = selectedInventoryDates.has(item.inventoryDateId)

                            return (
                                <div key={item.inventoryDateId || index} className={`rounded-lg border p-4 ${isSelected ? 'border-blue-300 bg-blue-50' : 'bg-white'}`}>
                                    {/* Card Header with Checkbox and Status */}
                                    <div className="mb-3 flex items-start justify-between">
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={(e) => handleSelectInventoryDate(item.inventoryDateId, e.target.checked)}
                                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                            />
                                            <div>
                                                <div className="font-bold text-red-600">
                                                    {new Date(item.travelDate).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                                                </div>
                                                <div className="text-sm font-semibold text-gray-700">Fare ID: {item.fareId}</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handlePnrStatusClick(item.inventoryDateId)}
                                            className="group relative cursor-pointer rounded p-1 transition-colors hover:bg-gray-100"
                                            title={getPnrStatusTooltip(pnrStatus)}
                                        >
                                            {renderPnrStatusIcon(pnrStatus)}
                                        </button>
                                    </div>

                                    {/* Card Body */}
                                    <div className="space-y-2">
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <div className="text-xs font-medium text-gray-500">Sector</div>
                                                <div className="text-sm">
                                                    <span className="font-bold">{item.fromCity}</span> ({item.departTime}) → <span className="font-bold">{item.toCity}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-xs font-medium text-gray-500">Airline</div>
                                                <div className="text-sm">
                                                    <span className="font-semibold text-blue-700">{item.airlineName}</span> -{item.airlineCode}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-4 gap-2">
                                            <div className="text-center">
                                                <div className="text-xs font-medium text-gray-500">Seats</div>
                                                <div className="text-sm font-bold">{totalSeats}</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-xs font-medium text-gray-500">Hold</div>
                                                <div className="text-sm font-bold text-orange-600">{hold}</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-xs font-medium text-gray-500">Sold</div>
                                                <div className="text-sm font-bold text-blue-600">{sold}</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-xs font-medium text-gray-500">Available</div>
                                                <div className="text-sm font-bold text-green-600">{available}</div>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="text-xs font-medium text-gray-500">PNR</div>
                                            <div className="text-sm font-bold text-orange-600">{item.pnr || 'N/A'}</div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                                            <button
                                                className="flex items-center gap-1 rounded bg-blue-100 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-200"
                                                onClick={() => toggleRow(item.inventoryDateId)}
                                            >
                                                <User size={14} />
                                                Passengers
                                            </button>
                                            <div className="flex gap-1">
                                                <button
                                                    className="rounded bg-blue-50 p-1.5 text-blue-400 hover:bg-blue-100"
                                                    title="Send Email"
                                                    onClick={async () => {
                                                        try {
                                                            const res = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)
                                                            setEmailPassengers(normalizePassengers(res))
                                                            setSelectedPassengers([])
                                                            setActiveInventoryId(item.inventoryId)
                                                            setActiveInventoryDateId(item.inventoryDateId)
                                                            setActiveInventoryDate(item)
                                                            setEmailType('PASSENGER')
                                                            setEmailModalOpen(true)
                                                        } catch (err) {
                                                            alert('Failed to load passengers')
                                                        }
                                                    }}
                                                >
                                                    <Mail size={16} />
                                                </button>
                                                <button
                                                    className="rounded bg-green-50 p-1.5 text-green-400 hover:bg-green-100"
                                                    title="Download Excel"
                                                    onClick={() => generateExcel(item)}
                                                >
                                                    <File size={16} />
                                                </button>
                                                <button
                                                    className="rounded bg-purple-50 p-1.5 text-purple-400 hover:bg-purple-100"
                                                    title="Send Invoice"
                                                    onClick={async () => {
                                                        try {
                                                            const res = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)
                                                            setEmailPassengers(normalizePassengers(res))
                                                            setSelectedPassengers([])
                                                            setActiveInventoryId(item.inventoryId)
                                                            setActiveInventoryDateId(item.inventoryDateId)
                                                            setActiveInventoryDate(item)
                                                            setEmailType('INVOICE')
                                                            setEmailModalOpen(true)
                                                        } catch (err) {
                                                            alert('Failed to load passengers')
                                                        }
                                                    }}
                                                >
                                                    <Ticket size={16} />
                                                </button>
                                                <button
                                                    className="rounded bg-yellow-50 p-1.5 text-yellow-400 hover:bg-yellow-100"
                                                    title="Edit Inventory"
                                                    onClick={() => {
                                                        navigate(`/series-segment-list/edit-inventory/${item.inventoryId}`)
                                                    }}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Passenger List */}
                                    {expandedRow === item.inventoryDateId && (
                                        <div className="mt-4 border-t pt-4">
                                            <PassengerList
                                                key={`${item._id}-plist-mobile`}
                                                inventoryId={item.inventoryId}
                                                inventoryDateId={item.inventoryDateId}
                                                totalSeats={totalSeats}
                                                basePrice={item.basePrice}
                                                users={users}
                                                inventory={item}
                                                inventoryDate={item}
                                            />
                                        </div>
                                    )}
                                </div>
                            )
                        })
                    )}
                </div>

                {/* Pagination */}
                <div className="mt-4">
                    <Pagination page={page} setPage={setPage} totalPage={totalPages} />
                </div>

                {/* Bulk Passenger Status Update Modal */}
                {showBulkPassengerStatusModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                        <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
                            <div className="border-b px-4 py-3">
                                <h3 className="font-semibold text-gray-700">Update Passenger Status for Seats</h3>
                            </div>
                            <div className="p-4">
                                <p className="mb-4 text-sm text-gray-600">
                                    Update passenger status for seats in <span className="font-semibold">{selectedInventoryDates.size}</span> selected inventory date(s)
                                </p>
                                <p className="mb-4 text-sm text-gray-600">
                                    Available seats for update: <span className="font-semibold">{getAvailableSeatsForSelectedDates()}</span>
                                </p>

                                <div className="mb-4">
                                    <label className="mb-1 block text-sm font-medium text-gray-700">Number of Seats to Update</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max={getAvailableSeatsForSelectedDates()}
                                        value={bulkStatusSeatCount}
                                        onChange={(e) => setBulkStatusSeatCount(Math.min(Number(e.target.value), getAvailableSeatsForSelectedDates()))}
                                        className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                        placeholder="Enter number of seats"
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="mb-1 block text-sm font-medium text-gray-700">New Passenger Status</label>
                                    <select
                                        value={bulkPassengerStatus}
                                        onChange={(e) => setBulkPassengerStatus(e.target.value)}
                                        className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="backend">Backend</option>
                                        <option value="confirmed">Confirmed</option>
                                        <option value="hold">Hold</option>
                                        <option value="irop">Irop</option>
                                        <option value="cancelled">Cancelled</option>
                                        <option value="refunded">Refunded</option>
                                        <option value="released">Released</option>
                                        <option value="ts">TS</option>
                                        <option value="tj">TJ</option>
                                        <option value="tbo">TBO</option>
                                        <option value="f2f">F2F</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div className="rounded bg-yellow-50 p-3 text-sm text-yellow-800">
                                    <p className="font-medium">⚠️ How this works:</p>
                                    <p className="mt-1">1. Updates existing passengers first (if any)</p>
                                    <p className="mt-1">2. Creates empty passengers for remaining seats</p>
                                    <p className="mt-1">3. Processes dates in chronological order</p>
                                    <p className="mt-1 font-semibold">Will affect passenger counts (Sold/Hold/Available).</p>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 border-t px-4 py-3">
                                <button
                                    onClick={() => setShowBulkPassengerStatusModal(false)}
                                    className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleBulkPassengerStatusUpdate}
                                    disabled={bulkPassengerLoading || !bulkStatusSeatCount}
                                    className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                    {bulkPassengerLoading ? 'Updating...' : `Update ${bulkStatusSeatCount} Seat(s)`}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Bulk Passenger Price Update Modal */}
                {showBulkPassengerPriceModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                        <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
                            <div className="border-b px-4 py-3">
                                <h3 className="font-semibold text-gray-700">Update Passenger Price for All Seats</h3>
                            </div>
                            <div className="p-4">
                                <p className="mb-4 text-sm text-gray-600">
                                    Update passenger price for ALL seats in <span className="font-semibold">{selectedInventoryDates.size}</span> selected inventory date(s)
                                </p>
                                <p className="mb-4 text-sm text-gray-600">
                                    Total seats to update: <span className="font-semibold">{countTotalSeatsForSelectedDates()}</span>
                                </p>

                                <div className="mb-4">
                                    <label className="mb-1 block text-sm font-medium text-gray-700">New Passenger Price (₹)</label>
                                    <input
                                        type="number"
                                        value={bulkPassengerPrice}
                                        onChange={(e) => setBulkPassengerPrice(Number(e.target.value))}
                                        className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                        placeholder="Enter new price"
                                    />
                                </div>

                                <div className="rounded bg-yellow-50 p-3 text-sm text-yellow-800">
                                    <p className="font-medium">⚠️ Important:</p>
                                    <p className="mt-1">1. Updates price for ALL existing passengers</p>
                                    <p className="mt-1">2. Creates empty passengers for remaining empty seats</p>
                                    <p className="mt-1">3. Empty passengers will have:</p>
                                    <ul className="mt-1 ml-4 list-disc">
                                        <li>Status: "backend"</li>
                                        <li>Email Status: "pending"</li>
                                        <li>Type: "adult"</li>
                                        <li>Title: "Mr"</li>
                                        <li>Empty name fields</li>
                                    </ul>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 border-t px-4 py-3">
                                <button
                                    onClick={() => setShowBulkPassengerPriceModal(false)}
                                    className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleBulkPassengerPriceUpdate}
                                    disabled={bulkPassengerLoading || !bulkPassengerPrice}
                                    className="rounded bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
                                >
                                    {bulkPassengerLoading ? 'Updating...' : `Update ${countTotalSeatsForSelectedDates()} Seats`}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <EmailPassengerModal
                    open={emailModalOpen}
                    passengers={emailPassengers}
                    selected={selectedPassengers}
                    setSelected={setSelectedPassengers}
                    emailType={emailType}
                    onClose={() => setEmailModalOpen(false)}
                    onSend={handleSendEmail}
                    inventoryDate={activeInventoryDate}
                    inventory={{ seriesId: activeInventoryDate ? { fareId: activeInventoryDate.fareId } : null }}
                />
            </div>
        </div>
    )
}

/* ===========================
   EMAIL PASSENGER MODAL (UPDATED)
=========================== */

function EmailPassengerModal({ open, passengers, selected, setSelected, onClose, onSend, emailType, inventoryDate, inventory }) {
    const [emailData, setEmailData] = useState({})
    const [isSending, setIsSending] = useState(false)

    useEffect(() => {
        // Initialize email data for each passenger
        if (passengers.length > 0) {
            const initialData = {}
            passengers.forEach((p) => {
                // Get travel date from inventoryDate prop
                const travelDate = inventoryDate?.travelDate ? new Date(inventoryDate.travelDate).toLocaleDateString('en-IN') : 'N/A'

                // Get PNR from inventoryDate
                const pnr = inventoryDate?.pnr || 'N/A'

                // Get fareId from inventory
                const fareId = inventory?.seriesId?.fareId || 'N/A'

                // Determine default subject based on email type
                let defaultSubject = ''
                if (emailType === 'INVOICE') {
                    defaultSubject = `Invoice - ${p.refId || p._id}`
                } else {
                    defaultSubject = `Inventory Booking / ${fareId} / ${travelDate} / ${pnr} / 1 seat`
                }

                initialData[p._id] = {
                    email: p.agentId?.companyEmail || '',
                    subject: defaultSubject,
                }
            })
            setEmailData(initialData)
        }
    }, [passengers, emailType, inventory, inventoryDate])

    if (!open) return null

    const toggle = (p) => {
        setSelected((prev) => (prev.find((x) => x._id === p._id) ? prev.filter((x) => x._id !== p._id) : [...prev, p]))
    }

    const handleEmailChange = (passengerId, email) => {
        setEmailData((prev) => ({
            ...prev,
            [passengerId]: {
                ...prev[passengerId],
                email,
            },
        }))
    }

    const handleSubjectChange = (passengerId, subject) => {
        setEmailData((prev) => ({
            ...prev,
            [passengerId]: {
                ...prev[passengerId],
                subject,
            },
        }))
    }

    const handleSend = async () => {
        if (selected.length === 0) {
            alert('Please select at least one passenger')
            return
        }

        // Validate emails
        for (const passenger of selected) {
            const data = emailData[passenger._id]
            if (!data?.email || !data.email.includes('@')) {
                alert(`Please enter a valid email for ${passenger.firstName} ${passenger.lastName}`)
                return
            }
        }

        setIsSending(true)
        try {
            await onSend(selected, emailData)
        } finally {
            setIsSending(false)
        }
    }

    const validPassengers = passengers.filter((p) => p._id)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
            <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b bg-slate-50 px-6 py-4">
                    <h3 className="text-lg font-bold text-slate-800">{emailType === 'INVOICE' ? 'Send Invoices' : 'Send Passenger Emails'}</h3>
                    <span className="rounded-full bg-slate-200 px-2 py-1 text-xs font-medium text-slate-500">{selected.length} Selected</span>
                </div>

                {/* List Body */}
                <div className="max-h-[500px] space-y-4 overflow-y-auto bg-slate-50/30 p-6">
                    {validPassengers.length === 0 ? (
                        <div className="py-8 text-center text-gray-500">No passengers with valid data found</div>
                    ) : (
                        validPassengers.map((p, idx) => {
                            const isSelected = selected.some((x) => x._id === p._id)
                            const passengerEmailData = emailData[p._id] || { email: '', subject: '' }

                            return (
                                <div
                                    key={p._id}
                                    className={`flex gap-4 rounded-xl border p-4 transition-all duration-200 ${
                                        isSelected ? 'border-blue-400 bg-white shadow-md' : 'border-slate-200 bg-white/50 opacity-80'
                                    }`}
                                >
                                    {/* Checkbox Section */}
                                    <div className="pt-1">
                                        <input
                                            type="checkbox"
                                            className="h-5 w-5 cursor-pointer rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            checked={isSelected}
                                            onChange={() => toggle(p)}
                                        />
                                    </div>

                                    {/* Content Section */}
                                    <div className="flex-1 space-y-4">
                                        {/* Top Row: Name and Meta */}
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h4 className="text-base font-bold text-slate-900">
                                                    {p.title} {p.firstName} {p.lastName}
                                                </h4>
                                                <div className="mt-1 flex gap-3 text-xs font-medium text-slate-500">
                                                    <span className="rounded bg-slate-100 px-2 py-0.5">Seat: {p.seat}</span>
                                                    <span className="rounded bg-slate-100 px-2 py-0.5">Ref: {p.refId}</span>
                                                    <span
                                                        className={`rounded px-2 py-0.5 ${
                                                            (emailType === 'INVOICE' ? p.invoiceEmailStatus : p.emailStatus) === 'sent'
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-amber-100 text-amber-700'
                                                        }`}
                                                    >
                                                        {emailType === 'INVOICE' ? p.invoiceEmailStatus || 'pending' : p.emailStatus || 'pending'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Editable Fields Grid */}
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            {/* Subject Field */}
                                            <div className="space-y-1">
                                                <label className="text-[11px] font-bold tracking-tight text-slate-400 uppercase">Email Subject</label>
                                                <input
                                                    type="text"
                                                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm transition outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                                    value={passengerEmailData.subject}
                                                    onChange={(e) => handleSubjectChange(p._id, e.target.value)}
                                                    placeholder="Enter subject..."
                                                />
                                            </div>

                                            {/* Email Field */}
                                            <div className="space-y-1">
                                                <label className="text-[11px] font-bold tracking-tight text-slate-400 uppercase">Recipient Email</label>
                                                <input
                                                    type="email"
                                                    className={`w-full rounded-md border px-3 py-1.5 text-sm transition outline-none focus:bg-white focus:ring-2 ${
                                                        !passengerEmailData.email
                                                            ? 'border-red-200 bg-red-50 focus:ring-red-100'
                                                            : 'border-slate-200 bg-slate-50 focus:border-blue-500 focus:ring-blue-100'
                                                    }`}
                                                    value={passengerEmailData.email}
                                                    onChange={(e) => handleEmailChange(p._id, e.target.value)}
                                                    placeholder="email@company.com"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 border-t bg-slate-50 px-6 py-4">
                    <button onClick={onClose} className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                        Cancel
                    </button>
                    <button
                        onClick={handleSend}
                        disabled={selected.length === 0 || isSending}
                        className={`rounded-lg px-6 py-2 text-sm font-bold text-white shadow-md transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-50 ${
                            emailType === 'INVOICE' ? 'bg-indigo-600 shadow-indigo-200 hover:bg-indigo-700' : 'bg-blue-600 shadow-blue-200 hover:bg-blue-700'
                        }`}
                    >
                        {isSending
                            ? 'Sending...'
                            : emailType === 'INVOICE'
                              ? `Send ${selected.length} Invoice${selected.length > 1 ? 's' : ''}`
                              : `Send ${selected.length} Email${selected.length > 1 ? 's' : ''}`}
                    </button>
                </div>
            </div>
        </div>
    )
}

/* ===========================
   PASSENGER LIST COMPONENT (Remains unchanged)
=========================== */
function PassengerList({ inventoryId, inventoryDateId, totalSeats, basePrice, inventory, inventoryDate }) {
    const [passengers, setPassengers] = useState([])
    const [loading, setLoading] = useState(true)
    const [users, setUsers] = useState([])
    const [editingRows, setEditingRows] = useState({}) // Track which rows are in edit mode
    const [infantPassengerId, setInfantPassengerId] = useState(null)
    const [infantForm, setInfantForm] = useState({
        title: 'Mr',
        firstName: '',
        lastName: '',
        dob: '',
        price: 1750,
    })
    // const depositCalled = useRef(new Set());

    const [confirmedDeposits, setConfirmedDeposits] = useState(new Set()) // tracks passenger._id

    const [showUserModal, setShowUserModal] = useState(false)
    const [selectedUser, setSelectedUser] = useState(null)

    // NEW STATES FOR BULK OPERATIONS
    const [selectedPassengerIds, setSelectedPassengerIds] = useState(new Set())
    const [showBulkPriceModal, setShowBulkPriceModal] = useState(false)
    const [showBulkStatusModal, setShowBulkStatusModal] = useState(false)
    const [bulkPrice, setBulkPrice] = useState(basePrice || 0)
    const [bulkStatus, setBulkStatus] = useState('confirmed')
    const [bulkActionLoading, setBulkActionLoading] = useState(false)

    const pnr = inventory?.pnr || inventoryDate?.pnr || ''

    // For travel date, handle date formatting properly
    const travelDateRaw = inventory?.travelDate || inventoryDate?.travelDate || ''
    const travelDate = travelDateRaw
        ? new Date(travelDateRaw).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : ''

    const fromCode = inventory?.fromCode || ''
    const toCode = inventory?.toCode || ''

    const normalizePassengers = (res) => {
        const data = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.data) ? res.data.data : []

        return data.map((p) => ({
            ...p,
            agentId: typeof p.agentId === 'object' ? p.agentId?._id : p.agentId,
        }))
    }

    const addDepositForPassenger = async (passenger) => {
        if (!passenger._id || confirmedDeposits.has(passenger._id)) return

        try {
            // Replace with your endpoint for adding the statement/deposit
            await AxiosInstance.post(`/agents/deposit/${passenger.agentId}`, {
                amount: passenger.price,
                paymentMode: 'auto', // or any default
                date: new Date().toISOString().split('T')[0],
                // remark: `Auto deposit for passenger ${passenger.firstName} ${passenger.lastName}`,
                remark: `Auto booking debit for ${passenger.firstName} ${passenger.lastName}`,
            })

            // toast.success(`Deposit added for ${passenger.firstName} ${passenger.lastName}`)

            setConfirmedDeposits((prev) => new Set(prev).add(passenger._id))
        } catch (error) {
            console.error('Failed to add deposit:', error)
            // toast.error(`Failed to add deposit for ${passenger.firstName} ${passenger.lastName}`)
        }
    }

    const openETicket = (passenger) => {
        window.open(`/e-ticket?pid=${passenger._id}`, '_blank')
    }

    const openInvoice = (passenger) => {
        window.open(`/invoice?pid=${passenger._id}`, '_blank')
    }

    useEffect(() => {
        const fetchPassengers = async () => {
            try {
                const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
                const fetchedPassengers = normalizePassengers(res)
                setPassengers(fetchedPassengers)

                // Reset selections when passengers are fetched
                setSelectedPassengerIds(new Set())
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        if (inventoryId && inventoryDateId) fetchPassengers()
    }, [inventoryId, inventoryDateId])

    useEffect(() => {
        passengers.forEach((p) => {
            if (p._id && p.status === 'confirmed' && p.agentId && !p.depositDone) {
                callDepositForPassenger(p)
            }
        })
    }, [passengers])

    const rows = []
    for (let i = 0; i < totalSeats; i++) {
        const existingPassenger = passengers[i]
        rows.push(
            existingPassenger
                ? { ...existingPassenger, refId: existingPassenger.refId || `AMT${i + 1}` }
                : {
                      type: 'adult',
                      title: 'Mr',
                      firstName: '',
                      lastName: '',
                      price: basePrice || 0,
                      seat: `A${i + 1}`,
                      assignedUser: '',
                      status: 'backend',
                      emailStatus: 'pending',
                      refId: `AMT${i + 1}`,
                  }
        )
    }

    // NEW: Handle passenger selection
    const handleSelectPassenger = (passengerId, isSelected) => {
        const newSelected = new Set(selectedPassengerIds)
        if (isSelected) {
            newSelected.add(passengerId)
        } else {
            newSelected.delete(passengerId)
        }
        setSelectedPassengerIds(newSelected)
    }

    // NEW: Select all passengers
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const allIds = rows
                .filter((p) => p._id) // Only select saved passengers
                .map((p) => p._id)
            setSelectedPassengerIds(new Set(allIds))
        } else {
            setSelectedPassengerIds(new Set())
        }
    }

    // NEW: Check if all saved passengers are selected
    const isAllSelected = () => {
        const savedPassengers = rows.filter((p) => p._id)
        return savedPassengers.length > 0 && selectedPassengerIds.size === savedPassengers.length
    }

    // NEW: Check if any passenger is selected
    const hasSelectedPassengers = selectedPassengerIds.size > 0

    // NEW: Bulk price update
    const handleBulkPriceUpdate = async () => {
        if (!hasSelectedPassengers) {
            alert('Please select at least one passenger')
            return
        }

        setBulkActionLoading(true)
        try {
            const updatePromises = Array.from(selectedPassengerIds).map(async (passengerId) => {
                const passenger = rows.find((p) => p._id === passengerId)
                if (passenger) {
                    await AxiosInstance.put(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passengerId}`, { ...passenger, price: bulkPrice })
                }
            })

            await Promise.all(updatePromises)

            // Refresh passengers
            const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
            setPassengers(normalizePassengers(res))

            alert(`Updated price for ${selectedPassengerIds.size} passenger(s) to ₹${bulkPrice}`)
            setShowBulkPriceModal(false)

            // Clear selections
            setSelectedPassengerIds(new Set())
        } catch (error) {
            console.error('Bulk price update failed:', error)
            alert('Failed to update prices')
        } finally {
            setBulkActionLoading(false)
        }
    }

    // NEW: Bulk status update
    const handleBulkStatusUpdate = async () => {
        if (!hasSelectedPassengers) {
            alert('Please select at least one passenger')
            return
        }

        setBulkActionLoading(true)
        try {
            const updatePromises = Array.from(selectedPassengerIds).map(async (passengerId) => {
                const passenger = rows.find((p) => p._id === passengerId)
                if (passenger) {
                    await AxiosInstance.put(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passengerId}`, { ...passenger, status: bulkStatus })
                }
            })

            await Promise.all(updatePromises)

            // Refresh passengers
            const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
            setPassengers(normalizePassengers(res))

            alert(`Updated status for ${selectedPassengerIds.size} passenger(s) to ${bulkStatus}`)
            setShowBulkStatusModal(false)

            // Clear selections
            setSelectedPassengerIds(new Set())
        } catch (error) {
            console.error('Bulk status update failed:', error)
            alert('Failed to update statuses')
        } finally {
            setBulkActionLoading(false)
        }
    }

    const handleChange = (index, field, value) => {
        const updated = [...rows]
        updated[index][field] = value
        setPassengers(updated)
    }

    const handleUpdatePassenger = async (index) => {
        const passenger = rows[index]
        try {
            if (passenger.agentId) {
                const selectedAgent = users.find((u) => u._id === passenger.agentId)
                if (selectedAgent) {
                    passenger.agent = {
                        id: selectedAgent._id,
                        name: selectedAgent.agentName,
                        email: selectedAgent.companyEmail,
                    }
                }
            }

            let url = `/passengers/${inventoryId}/date/${inventoryDateId}/passengers`
            if (passenger._id) {
                await AxiosInstance.put(`${url}/${passenger._id}`, passenger)
                alert(`Passenger ${index + 1} updated`)
            } else {
                await AxiosInstance.post(url, passenger)
                alert(`Passenger ${index + 1} saved`)
            }

            // Exit edit mode after save
            setEditingRows((prev) => ({ ...prev, [index]: false }))

            const res = await AxiosInstance.get(url)
            const updatedPassengers = normalizePassengers(res)
            setPassengers(updatedPassengers)

            if (typeof window.dispatchEvent === 'function') {
                window.dispatchEvent(new CustomEvent('passengerUpdated', { detail: { inventoryDateId, passengers: updatedPassengers } }))
            }
        } catch (error) {
            alert('Failed to save passenger')
        }
    }

    const saveInfant = async (passengerId) => {
        if (!passengerId) {
            alert('Save passenger first')
            return
        }

        try {
            await AxiosInstance.post(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passengerId}/infant`, {
                title: infantForm.title,
                firstName: infantForm.firstName,
                lastName: infantForm.lastName,
                dob: new Date(infantForm.dob),
                price: infantForm.price || 1750,
            })

            alert('Infant saved successfully')

            setInfantPassengerId(null)
            setInfantForm({ title: 'Mr', firstName: '', dob: '' })

            // Refresh passengers
            const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
            setPassengers(normalizePassengers(res))
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to save infant')
        }
    }

    const toggleEditMode = (index) => {
        setEditingRows((prev) => ({
            ...prev,
            [index]: !prev[index],
        }))
    }

    const cancelEdit = (index) => {
        // Reset the row to original data
        const originalPassenger = passengers[index]
        if (originalPassenger) {
            const updated = [...rows]
            updated[index] = { ...originalPassenger }
            setPassengers(updated)
        }
        setEditingRows((prev) => ({ ...prev, [index]: false }))
    }

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await AxiosInstance.get('/agents')
                setUsers(res.agents || [])
            } catch (err) {
                console.error('Failed to fetch users', err)
            }
        }
        fetchUsers()
    }, [])

    const openUserModal = (agentId) => {
        const user = users.find((u) => u._id === agentId)
        if (!user) return

        setSelectedUser(user)
        setShowUserModal(true)
    }

    const isInfantComplete = (infant) => {
        return infant && infant.title && infant.firstName && infant.lastName && infant.dob && typeof infant.price === 'number'
    }

    const depositCalled = useRef(new Set()) // add this at the top with other hooks

    const callDepositForPassenger = async (passenger) => {
        if (!passenger._id || depositCalled.current.has(passenger._id)) return // prevent double call

        try {
            // const totalAmount = passenger.price + (passenger.infant?.price || 0)
            const hasValidInfant = isInfantComplete(passenger.infant)

            const totalAmount = Number(passenger.price) + (hasValidInfant ? Number(passenger.infant.price) : 0)

            const payload = {
                amount: totalAmount,
                paymentMode: 'deposit',
                date: new Date().toISOString().split('T')[0],
                // remark: `Auto booking debit for ${passenger.firstName} ${passenger.lastName}${passenger.infant ? ' + infant' : ''}`,
                remark: `Auto booking debit for ${passenger.firstName} ${passenger.lastName}${hasValidInfant ? ' + infant' : ''}`,

                transactionDetails: {
                    from: fromCode || undefined,
                    to: toCode || undefined,
                    travelDate: travelDate || undefined,
                    seat: passenger.seat,
                    pnr: pnr || undefined,
                    passengerName: `${passenger.title} ${passenger.firstName} ${passenger.lastName}`,
                    // Get values from inventory props
                    // infant details (optional)
                    // ...(passenger.infant
                    //     ? {
                    //           infantName: `${passenger.infant.title} ${passenger.infant.firstName} ${passenger.infant.lastName}`,
                    //           infantDob: passenger.infant.dob,
                    //       }
                    //     : {}),
                    ...(hasValidInfant
                        ? {
                              infantName: `${passenger.infant.title} ${passenger.infant.firstName} ${passenger.infant.lastName}`,
                              infantDob: passenger.infant.dob,
                          }
                        : {}),
                },
            }

            await AxiosInstance.post(`/agents/deposit/${passenger.agentId}`, payload)

            // mark passenger as deposited
            await AxiosInstance.put(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passenger._id}`, { depositDone: true })

            depositCalled.current.add(passenger._id) // mark as called
            console.log(`✅ Deposit done for ${passenger.firstName}`)
        } catch (err) {
            console.error('❌ Deposit failed', err)
        }
    }

    if (loading) return <div className="p-4 text-sm text-gray-500 italic">Loading passengers...</div>

    return (
        <div className="overflow-x-auto p-4">
            {/* NEW: Bulk Actions Toolbar */}
            <div className="mb-4 rounded-lg border bg-blue-50 p-3">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="select-all-passengers"
                                checked={isAllSelected()}
                                onChange={handleSelectAll}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label htmlFor="select-all-passengers" className="text-sm font-medium text-gray-700">
                                Select All ({selectedPassengerIds.size} selected)
                            </label>
                        </div>

                        {hasSelectedPassengers && (
                            <div className="flex flex-wrap items-center gap-2">
                                <button onClick={() => setShowBulkPriceModal(true)} className="rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700">
                                    Update Price ({selectedPassengerIds.size})
                                </button>
                                <button
                                    onClick={() => setShowBulkStatusModal(true)}
                                    className="rounded bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-700"
                                >
                                    Update Status ({selectedPassengerIds.size})
                                </button>
                                <button
                                    onClick={() => setSelectedPassengerIds(new Set())}
                                    className="rounded bg-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-400"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="text-sm text-gray-600">Total: {rows.filter((p) => p._id).length} saved passengers</div>
                </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden overflow-x-auto md:block">
                <Table>
                    <TableHeader>
                        <TableRow className="pointer-events-none bg-yellow-200">
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Select</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">#</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Type</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Title</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">First Name</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Last Name</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Price</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">A/C</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Status</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Email</TableHead>
                            <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Ref ID</TableHead>
                            <TableHead className="w-10 border-t border-b border-gray-400 px-4 py-3 font-semibold">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((p, index) => {
                            const isEditing = editingRows[index]
                            const isSelected = p._id ? selectedPassengerIds.has(p._id) : false
                            const agentDisplay =
                                p.agentName ||
                                (() => {
                                    const agent = users.find((u) => u._id === p.agentId)
                                    return agent ? `${agent.agentCode}` : ''
                                })()

                            // Check if passenger details are filled
                            const hasFilledDetails = p.firstName && p.lastName && p.price !== undefined && p.refId

                            return (
                                <React.Fragment key={p._id || index}>
                                    <TableRow key={p._id || `new-${index}`} className={`${hasFilledDetails ? 'bg-yellow-100' : 'bg-white'} ${isEditing ? 'bg-blue-50' : ''}`}>
                                        <TableCell className="border-r border-gray-300 text-center">
                                            {p._id && (
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={(e) => handleSelectPassenger(p._id, e.target.checked)}
                                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell className="border-r border-gray-300 text-center">{index + 1}</TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <select value={p.type} onChange={(e) => handleChange(index, 'type', e.target.value)} className="rounded border p-1">
                                                    <option value="adult">Adult</option>
                                                    <option value="child">Child</option>
                                                </select>
                                            ) : (
                                                <span className="font-medium capitalize">{p.type}</span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <select value={p.title} onChange={(e) => handleChange(index, 'title', e.target.value)} className="rounded border p-1">
                                                    <option value="Mr">Mr</option>
                                                    <option value="Mrs">Mrs</option>
                                                    <option value="Miss">Miss</option>
                                                    <option value="Ms">Ms</option>
                                                </select>
                                            ) : (
                                                <span>{p.title}</span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={p.firstName}
                                                    onChange={(e) => handleChange(index, 'firstName', e.target.value)}
                                                    className="w-full rounded border p-1"
                                                />
                                            ) : (
                                                <span>{p.firstName}</span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={p.lastName}
                                                    onChange={(e) => handleChange(index, 'lastName', e.target.value)}
                                                    className="w-full rounded border p-1"
                                                />
                                            ) : (
                                                <span>{p.lastName}</span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    value={p.price}
                                                    onChange={(e) => handleChange(index, 'price', e.target.value)}
                                                    className="w-full rounded border p-1"
                                                />
                                            ) : (
                                                <span>₹{p.price}</span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <div className="flex flex-col gap-1">
                                                    <input
                                                        type="text"
                                                        value={
                                                            p.agentName
                                                                ? p.agentName
                                                                : (() => {
                                                                      const agent = users.find((u) => u._id === p.agentId)
                                                                      return agent ? `${agent.agentName} (${agent.companyEmail})` : ''
                                                                  })()
                                                        }
                                                        onChange={(e) => {
                                                            const input = e.target.value
                                                            handleChange(index, 'agentName', input)
                                                            const match = users.find((u) => `${u.agentName} (${u.companyEmail})`.toLowerCase() === input.toLowerCase())
                                                            handleChange(index, 'agentId', match?._id || '')
                                                        }}
                                                        list={`agent-list-${index}`}
                                                        className="w-full rounded border p-1"
                                                        placeholder="Type agent name..."
                                                    />
                                                    <datalist id={`agent-list-${index}`}>
                                                        {users.map((u) => (
                                                            <option key={u._id} value={`${u.agentName} (${u.companyEmail})`} />
                                                        ))}
                                                    </datalist>
                                                </div>
                                            ) : (
                                                <span
                                                    onClick={() => openUserModal(p.agentId)}
                                                    className="text-black-700 inline-flex cursor-pointer items-center gap-1 text-sm font-medium transition-colors hover:text-blue-900 hover:underline"
                                                    title="View user details"
                                                >
                                                    {agentDisplay || '—'}
                                                </span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <select
                                                    value={p.status}
                                                    onChange={(e) => handleChange(index, 'status', e.target.value)}
                                                    className={`rounded border p-1 text-xs font-medium ${
                                                        p.status === 'confirmed'
                                                            ? 'text-green-600'
                                                            : p.status === 'cancelled' || p.status === 'refunded'
                                                              ? 'text-red-600'
                                                              : 'text-slate-600'
                                                    }`}
                                                >
                                                    <option value="backend">Backend</option>
                                                    <option value="confirmed">Confirmed</option>
                                                    <option value="hold">Hold</option>
                                                    <option value="irop">Irop</option>
                                                    <option value="cancelled">Cancelled</option>
                                                    <option value="refunded">Refunded</option>
                                                    <option value="released">Released</option>
                                                    <option value="ts">TS</option>
                                                    <option value="tj">TJ</option>
                                                    <option value="tbo">TBO</option>
                                                    <option value="f2f">F2F</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            ) : (
                                                <span
                                                    className={`text-xs font-medium capitalize ${
                                                        p.status === 'confirmed'
                                                            ? 'text-green-600'
                                                            : p.status === 'cancelled' || p.status === 'refunded'
                                                              ? 'text-red-600'
                                                              : 'text-slate-600'
                                                    }`}
                                                >
                                                    {p.status}
                                                </span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            {isEditing ? (
                                                <select
                                                    value={p.emailStatus}
                                                    onChange={(e) => handleChange(index, 'emailStatus', e.target.value)}
                                                    className="rounded border p-1 text-xs"
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="sent">Sent</option>
                                                </select>
                                            ) : (
                                                <span className={`text-xs capitalize ${p.emailStatus === 'sent' ? 'text-green-600' : 'text-orange-600'}`}>{p.emailStatus}</span>
                                            )}
                                        </TableCell>

                                        <TableCell className="border-r border-gray-300 text-center">
                                            <input type="text" value={p.refId} readOnly className="w-20 rounded border bg-gray-200 p-1 font-mono text-xs font-bold" />
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                {isEditing ? (
                                                    <>
                                                        {/* Save Button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleUpdatePassenger(index)}
                                                            className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700"
                                                        >
                                                            {p._id ? 'Update' : 'Save'}
                                                        </button>

                                                        {/* Cancel Button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => cancelEdit(index)}
                                                            className="rounded bg-gray-600 px-2 py-1 text-xs text-white hover:bg-gray-700"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        {/* Edit Button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleEditMode(index)}
                                                            className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (!p._id) {
                                                                    alert('Save passenger first')
                                                                    return
                                                                }
                                                                setInfantPassengerId(p._id)
                                                                setInfantForm({
                                                                    title: p.infant?.title || 'Mr',
                                                                    firstName: p.infant?.firstName || '',
                                                                    lastName: p.infant?.lastName || '',
                                                                    dob: p.infant?.dob ? p.infant.dob.split('T')[0] : '',
                                                                    price: p.infant?.price || 1750,
                                                                })
                                                            }}
                                                            className={`rounded px-2 py-1 text-xs text-white ${
                                                                p._id
                                                                    ? p.infant?.firstName && p.infant?.dob && p.infant?.title
                                                                        ? 'bg-pink-600 hover:bg-pink-700'
                                                                        : 'bg-blue-600 hover:bg-blue-700'
                                                                    : 'cursor-not-allowed bg-gray-400'
                                                            }`}
                                                            disabled={!p._id}
                                                        >
                                                            {p._id && p.infant?.firstName && p.infant?.dob && p.infant?.title ? 'Edit Infant' : 'Add Infant'}
                                                        </button>

                                                        {/* E-Ticket and Invoice buttons */}
                                                        {(() => {
                                                            const isFilled = p.firstName && p.lastName && p.price !== undefined && p.refId && p._id
                                                            return (
                                                                <>
                                                                    <button
                                                                        onClick={() => isFilled && openETicket(p)}
                                                                        className={`rounded px-2 py-1 text-xs text-white ${
                                                                            isFilled ? 'bg-green-600 hover:bg-green-700' : 'cursor-not-allowed bg-gray-400'
                                                                        }`}
                                                                        disabled={!isFilled}
                                                                    >
                                                                        E-Ticket
                                                                    </button>

                                                                    <button
                                                                        onClick={() => isFilled && openInvoice(p)}
                                                                        className={`rounded px-2 py-1 text-xs text-white ${
                                                                            isFilled ? 'bg-purple-600 hover:bg-purple-700' : 'cursor-not-allowed bg-gray-400'
                                                                        }`}
                                                                        disabled={!isFilled}
                                                                    >
                                                                        Invoice
                                                                    </button>
                                                                </>
                                                            )
                                                        })()}
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                    {/* Infant rows remain unchanged */}
                                    {p.infant?.title && p.infant?.firstName && p.infant?.dob && infantPassengerId !== p._id && (
                                        <TableRow className="bg-pink-50">
                                            <TableCell colSpan={12}>
                                                <div className="flex items-center gap-6 px-4 py-0 text-sm">
                                                    <span className="font-semibold text-pink-700">Infant</span>
                                                    <span>
                                                        <b>Title:</b> {p.infant.title}
                                                    </span>
                                                    <span>
                                                        <b>Name:</b> {p.infant.firstName} {p.infant.lastName}
                                                    </span>

                                                    <span>
                                                        <b>Price:</b> ₹{p.infant.price}
                                                    </span>

                                                    <span>
                                                        <b>DOB:</b> {new Date(p.infant.dob).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {infantPassengerId === p._id && (
                                        <TableRow className="bg-pink-100">
                                            <TableCell colSpan={12}>
                                                <div className="flex items-center gap-3 p-3">
                                                    <select
                                                        value={infantForm.title}
                                                        onChange={(e) => setInfantForm({ ...infantForm, title: e.target.value })}
                                                        className="rounded border p-1"
                                                    >
                                                        <option value="Mr">Mr</option>
                                                        <option value="Ms">Ms</option>
                                                    </select>

                                                    <input
                                                        type="text"
                                                        placeholder="Infant First Name"
                                                        value={infantForm.firstName}
                                                        onChange={(e) => setInfantForm({ ...infantForm, firstName: e.target.value })}
                                                        className="rounded border p-1"
                                                    />

                                                    <input
                                                        type="text"
                                                        placeholder="Infant Last Name"
                                                        value={infantForm.lastName}
                                                        onChange={(e) => setInfantForm({ ...infantForm, lastName: e.target.value })}
                                                        className="rounded border p-1"
                                                    />
                                                    <input
                                                        type="number"
                                                        placeholder="Price"
                                                        value={infantForm.price}
                                                        onChange={(e) =>
                                                            setInfantForm({
                                                                ...infantForm,
                                                                price: e.target.value === '' ? 1750 : Number(e.target.value),
                                                            })
                                                        }
                                                        className="w-24 rounded border p-1"
                                                    />

                                                    <input
                                                        type="date"
                                                        value={infantForm.dob}
                                                        onChange={(e) => setInfantForm({ ...infantForm, dob: e.target.value })}
                                                        className="rounded border p-1"
                                                    />

                                                    <button onClick={() => saveInfant(p._id)} className="rounded bg-green-600 px-3 py-1 text-xs text-white">
                                                        Save Infant
                                                    </button>

                                                    <button onClick={() => setInfantPassengerId(null)} className="rounded bg-gray-500 px-3 py-1 text-xs text-white">
                                                        Cancel
                                                    </button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </React.Fragment>
                            )
                        })}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Card View for Passengers */}
            <div className="space-y-4 md:hidden">
                {rows.map((p, index) => {
                    const isEditing = editingRows[index]
                    const isSelected = p._id ? selectedPassengerIds.has(p._id) : false
                    const agentDisplay =
                        p.agentName ||
                        (() => {
                            const agent = users.find((u) => u._id === p.agentId)
                            return agent ? `${agent.agentCode}` : ''
                        })()
                    const hasFilledDetails = p.firstName && p.lastName && p.price !== undefined && p.refId

                    return (
                        <div key={p._id || index} className={`rounded-lg border p-4 ${hasFilledDetails ? 'bg-yellow-50' : 'bg-white'} ${isEditing ? 'bg-blue-50' : ''}`}>
                            {/* Card Header */}
                            <div className="mb-3 flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    {p._id && (
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={(e) => handleSelectPassenger(p._id, e.target.checked)}
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                    )}
                                    <div>
                                        <div className="font-bold">
                                            Seat {index + 1}: {p.seat}
                                        </div>
                                        <div className="text-sm font-semibold text-gray-700">Ref: {p.refId}</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div
                                        className={`text-sm font-medium capitalize ${p.status === 'confirmed' ? 'text-green-600' : p.status === 'cancelled' ? 'text-red-600' : 'text-slate-600'}`}
                                    >
                                        {p.status}
                                    </div>
                                    <div className="text-xs text-gray-500">₹{p.price}</div>
                                </div>
                            </div>

                            {/* Card Body */}
                            {isEditing ? (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Type</div>
                                            <select value={p.type} onChange={(e) => handleChange(index, 'type', e.target.value)} className="w-full rounded border p-1 text-sm">
                                                <option value="adult">Adult</option>
                                                <option value="child">Child</option>
                                            </select>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Title</div>
                                            <select value={p.title} onChange={(e) => handleChange(index, 'title', e.target.value)} className="w-full rounded border p-1 text-sm">
                                                <option value="Mr">Mr</option>
                                                <option value="Mrs">Mrs</option>
                                                <option value="Miss">Miss</option>
                                                <option value="Ms">Ms</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">First Name</div>
                                        <input
                                            type="text"
                                            value={p.firstName}
                                            onChange={(e) => handleChange(index, 'firstName', e.target.value)}
                                            className="w-full rounded border p-1 text-sm"
                                            placeholder="First Name"
                                        />
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Last Name</div>
                                        <input
                                            type="text"
                                            value={p.lastName}
                                            onChange={(e) => handleChange(index, 'lastName', e.target.value)}
                                            className="w-full rounded border p-1 text-sm"
                                            placeholder="Last Name"
                                        />
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Price (₹)</div>
                                        <input
                                            type="number"
                                            value={p.price}
                                            onChange={(e) => handleChange(index, 'price', e.target.value)}
                                            className="w-full rounded border p-1 text-sm"
                                            placeholder="Price"
                                        />
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Agent</div>
                                        <input
                                            type="text"
                                            value={
                                                p.agentName
                                                    ? p.agentName
                                                    : (() => {
                                                          const agent = users.find((u) => u._id === p.agentId)
                                                          return agent ? `${agent.agentName} (${agent.companyEmail})` : ''
                                                      })()
                                            }
                                            onChange={(e) => {
                                                const input = e.target.value
                                                handleChange(index, 'agentName', input)
                                                const match = users.find((u) => `${u.agentName} (${u.companyEmail})`.toLowerCase() === input.toLowerCase())
                                                handleChange(index, 'agentId', match?._id || '')
                                            }}
                                            list={`agent-list-mobile-${index}`}
                                            className="w-full rounded border p-1 text-sm"
                                            placeholder="Type agent name..."
                                        />
                                        <datalist id={`agent-list-mobile-${index}`}>
                                            {users.map((u) => (
                                                <option key={u._id} value={`${u.agentName} (${u.companyEmail})`} />
                                            ))}
                                        </datalist>
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Status</div>
                                        <select
                                            value={p.status}
                                            onChange={(e) => handleChange(index, 'status', e.target.value)}
                                            className={`w-full rounded border p-1 text-sm font-medium ${
                                                p.status === 'confirmed'
                                                    ? 'text-green-600'
                                                    : p.status === 'cancelled' || p.status === 'refunded'
                                                      ? 'text-red-600'
                                                      : 'text-slate-600'
                                            }`}
                                        >
                                            <option value="backend">Backend</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="hold">Hold</option>
                                            <option value="irop">Irop</option>
                                            <option value="cancelled">Cancelled</option>
                                            <option value="refunded">Refunded</option>
                                            <option value="released">Released</option>
                                            <option value="ts">TS</option>
                                            <option value="tj">TJ</option>
                                            <option value="tbo">TBO</option>
                                            <option value="f2f">F2F</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Email Status</div>
                                        <select
                                            value={p.emailStatus}
                                            onChange={(e) => handleChange(index, 'emailStatus', e.target.value)}
                                            className="w-full rounded border p-1 text-sm"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="sent">Sent</option>
                                        </select>
                                    </div>

                                    <div className="flex gap-2 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => handleUpdatePassenger(index)}
                                            className="flex-1 rounded bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
                                        >
                                            {p._id ? 'Update' : 'Save'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => cancelEdit(index)}
                                            className="flex-1 rounded bg-gray-600 px-3 py-2 text-sm font-medium text-white hover:bg-gray-700"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Type/Title</div>
                                            <div className="text-sm">
                                                {p.type} / {p.title}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Name</div>
                                            <div className="text-sm">
                                                {p.firstName} {p.lastName}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-xs font-medium text-gray-500">Agent</div>
                                        <div className="text-sm font-medium">{agentDisplay || '—'}</div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <div className="text-xs font-medium text-gray-500">Email Status</div>
                                            <div className={`text-sm capitalize ${p.emailStatus === 'sent' ? 'text-green-600' : 'text-orange-600'}`}>{p.emailStatus}</div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap gap-2 pt-3">
                                        <button
                                            type="button"
                                            onClick={() => toggleEditMode(index)}
                                            className="rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (!p._id) {
                                                    alert('Save passenger first')
                                                    return
                                                }
                                                setInfantPassengerId(p._id)
                                                setInfantForm({
                                                    title: p.infant?.title || 'Mr',
                                                    firstName: p.infant?.firstName || '',
                                                    lastName: p.infant?.lastName || '',
                                                    dob: p.infant?.dob ? p.infant.dob.split('T')[0] : '',
                                                    price: p.infant?.price || 1750,
                                                })
                                            }}
                                            className={`rounded px-3 py-1.5 text-xs font-medium text-white ${
                                                p._id
                                                    ? p.infant?.firstName && p.infant?.dob && p.infant?.title
                                                        ? 'bg-pink-600 hover:bg-pink-700'
                                                        : 'bg-blue-600 hover:bg-blue-700'
                                                    : 'cursor-not-allowed bg-gray-400'
                                            }`}
                                            disabled={!p._id}
                                        >
                                            {p._id && p.infant?.firstName && p.infant?.dob && p.infant?.title ? 'Edit Infant' : 'Add Infant'}
                                        </button>

                                        {(() => {
                                            const isFilled = p.firstName && p.lastName && p.price !== undefined && p.refId && p._id
                                            return (
                                                <>
                                                    <button
                                                        onClick={() => isFilled && openETicket(p)}
                                                        className={`rounded px-3 py-1.5 text-xs font-medium text-white ${
                                                            isFilled ? 'bg-green-600 hover:bg-green-700' : 'cursor-not-allowed bg-gray-400'
                                                        }`}
                                                        disabled={!isFilled}
                                                    >
                                                        E-Ticket
                                                    </button>

                                                    <button
                                                        onClick={() => isFilled && openInvoice(p)}
                                                        className={`rounded px-3 py-1.5 text-xs font-medium text-white ${
                                                            isFilled ? 'bg-purple-600 hover:bg-purple-700' : 'cursor-not-allowed bg-gray-400'
                                                        }`}
                                                        disabled={!isFilled}
                                                    >
                                                        Invoice
                                                    </button>
                                                </>
                                            )
                                        })()}
                                    </div>
                                </div>
                            )}

                            {/* Infant Display */}
                            {p.infant?.title && p.infant?.firstName && p.infant?.dob && infantPassengerId !== p._id && (
                                <div className="mt-3 rounded bg-pink-50 p-3">
                                    <div className="flex items-center justify-between">
                                        <div className="font-semibold text-pink-700">Infant Details</div>
                                    </div>
                                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <span className="font-medium">Name:</span> {p.infant.firstName} {p.infant.lastName}
                                        </div>
                                        <div>
                                            <span className="font-medium">Title:</span> {p.infant.title}
                                        </div>
                                        <div>
                                            <span className="font-medium">Price:</span> ₹{p.infant.price}
                                        </div>
                                        <div>
                                            <span className="font-medium">DOB:</span> {new Date(p.infant.dob).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Infant Edit Form */}
                            {infantPassengerId === p._id && (
                                <div className="mt-3 rounded bg-pink-100 p-3">
                                    <div className="mb-2 font-semibold text-pink-700">{p.infant?.firstName ? 'Edit Infant' : 'Add Infant'}</div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <select
                                            value={infantForm.title}
                                            onChange={(e) => setInfantForm({ ...infantForm, title: e.target.value })}
                                            className="rounded border p-1 text-sm"
                                        >
                                            <option value="Mr">Mr</option>
                                            <option value="Ms">Ms</option>
                                        </select>

                                        <input
                                            type="text"
                                            placeholder="First Name"
                                            value={infantForm.firstName}
                                            onChange={(e) => setInfantForm({ ...infantForm, firstName: e.target.value })}
                                            className="rounded border p-1 text-sm"
                                        />

                                        <input
                                            type="text"
                                            placeholder="Last Name"
                                            value={infantForm.lastName}
                                            onChange={(e) => setInfantForm({ ...infantForm, lastName: e.target.value })}
                                            className="rounded border p-1 text-sm"
                                        />

                                        <input
                                            type="number"
                                            placeholder="Price"
                                            value={infantForm.price}
                                            onChange={(e) =>
                                                setInfantForm({
                                                    ...infantForm,
                                                    price: e.target.value === '' ? 1750 : Number(e.target.value),
                                                })
                                            }
                                            className="rounded border p-1 text-sm"
                                        />

                                        <input
                                            type="date"
                                            value={infantForm.dob}
                                            onChange={(e) => setInfantForm({ ...infantForm, dob: e.target.value })}
                                            className="rounded border p-1 text-sm"
                                        />

                                        <div className="col-span-2 flex gap-2">
                                            <button onClick={() => saveInfant(p._id)} className="flex-1 rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white">
                                                Save Infant
                                            </button>
                                            <button onClick={() => setInfantPassengerId(null)} className="flex-1 rounded bg-gray-500 px-3 py-1.5 text-xs font-medium text-white">
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Bulk Price Update Modal */}
            {showBulkPriceModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
                        <div className="border-b px-4 py-3">
                            <h3 className="font-semibold text-gray-700">Update Price for Selected Passengers</h3>
                        </div>
                        <div className="p-4">
                            <p className="mb-4 text-sm text-gray-600">
                                Update price for <span className="font-semibold">{selectedPassengerIds.size}</span> selected passenger(s)
                            </p>
                            <div className="mb-4">
                                <label className="mb-1 block text-sm font-medium text-gray-700">New Price (₹)</label>
                                <input
                                    type="number"
                                    value={bulkPrice}
                                    onChange={(e) => setBulkPrice(Number(e.target.value))}
                                    className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    placeholder="Enter new price"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 border-t px-4 py-3">
                            <button onClick={() => setShowBulkPriceModal(false)} className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                Cancel
                            </button>
                            <button
                                onClick={handleBulkPriceUpdate}
                                disabled={bulkActionLoading}
                                className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                            >
                                {bulkActionLoading ? 'Updating...' : 'Update Price'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Bulk Status Update Modal */}
            {showBulkStatusModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
                        <div className="border-b px-4 py-3">
                            <h3 className="font-semibold text-gray-700">Update Status for Selected Passengers</h3>
                        </div>
                        <div className="p-4">
                            <p className="mb-4 text-sm text-gray-600">
                                Update status for <span className="font-semibold">{selectedPassengerIds.size}</span> selected passenger(s)
                            </p>
                            <div className="mb-4">
                                <label className="mb-1 block text-sm font-medium text-gray-700">New Status</label>
                                <select
                                    value={bulkStatus}
                                    onChange={(e) => setBulkStatus(e.target.value)}
                                    className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value="backend">Backend</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="hold">Hold</option>
                                    <option value="irop">Irop</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="refunded">Refunded</option>
                                    <option value="released">Released</option>
                                    <option value="ts">TS</option>
                                    <option value="tj">TJ</option>
                                    <option value="tbo">TBO</option>
                                    <option value="f2f">F2F</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 border-t px-4 py-3">
                            <button onClick={() => setShowBulkStatusModal(false)} className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                Cancel
                            </button>
                            <button
                                onClick={handleBulkStatusUpdate}
                                disabled={bulkActionLoading}
                                className="rounded bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
                            >
                                {bulkActionLoading ? 'Updating...' : 'Update Status'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* User Details Modal (unchanged) */}
            {showUserModal && selectedUser && (
                <div className="fixed inset-0 z-50 bg-black/40">
                    <div className="flex justify-center pt-16">
                        <div className="w-full max-w-md rounded bg-white shadow-lg">
                            <div className="border-b px-4 py-3">
                                <h3 className="text-center text-sm font-semibold text-gray-700">User Details</h3>
                            </div>
                            <div className="px-4 py-3">
                                <table className="w-full border-collapse text-sm">
                                    <tbody>
                                        <tr className="border-b">
                                            <td className="w-1/2 bg-gray-50 px-2 py-2 font-medium text-gray-600">Agency/Customer name</td>
                                            <td className="px-2 py-2 text-gray-800">{selectedUser.agentName || '—'}</td>
                                        </tr>
                                        <tr className="border-b">
                                            <td className="bg-gray-50 px-2 py-2 font-medium text-gray-600">Contact Email</td>
                                            <td className="px-2 py-2 text-gray-800">{selectedUser.companyEmail || '—'}</td>
                                        </tr>
                                        <tr>
                                            <td className="bg-gray-50 px-2 py-2 font-medium text-gray-600">Contact Mobile</td>
                                            <td className="px-2 py-2 text-gray-800">{selectedUser.companyMobile || '—'}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end border-t px-4 py-3">
                                <button
                                    onClick={() => {
                                        setShowUserModal(false)
                                        setSelectedUser(null)
                                    }}
                                    className="rounded bg-red-500 px-5 py-1.5 text-xs font-medium text-white hover:bg-red-600"
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

// for responsive

// 'use client'

// import React, { useEffect, useRef, useState } from 'react'
// import { saveAs } from 'file-saver'
// import { Binoculars, Check, DollarSign, File, Hash, Mail, Pencil, Ticket, Upload, User, X } from 'lucide-react'
// import { useNavigate } from 'react-router-dom'
// import * as XLSX from 'xlsx-js-style'

// import Pagination from '@/components/Pagination'
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
// import { AxiosInstance } from '@/utils/api'

// /* ===========================
//    COMPLETED FARE LIST
// =========================== */

// export default function InventoryList() {
//     const [inventoryDates, setInventoryDates] = useState([])
//     const [loading, setLoading] = useState(true)
//     const [expandedRow, setExpandedRow] = useState(null)
//     const [users, setUsers] = useState([])
//     const navigate = useNavigate()
//     const [page, setPage] = useState(1)
//     const [totalPages, setTotalPages] = useState(1)
//     const limit = 10
//     const [activeInventoryId, setActiveInventoryId] = useState(null)

//     const [emailModalOpen, setEmailModalOpen] = useState(false)
//     const [emailPassengers, setEmailPassengers] = useState([])
//     const [selectedPassengers, setSelectedPassengers] = useState([])
//     const [activeInventoryDateId, setActiveInventoryDateId] = useState(null)
//     const [emailType, setEmailType] = useState('PASSENGER')
//     const [passengerCounts, setPassengerCounts] = useState({})
//     const [pnrStatuses, setPnrStatuses] = useState({})
//     const [activeInventoryDate, setActiveInventoryDate] = useState(null)

//     // NEW STATES FOR BULK OPERATIONS
//     const [selectedInventoryDates, setSelectedInventoryDates] = useState(new Set())
//     const [showBulkPassengerStatusModal, setShowBulkPassengerStatusModal] = useState(false)
//     const [showBulkPassengerPriceModal, setShowBulkPassengerPriceModal] = useState(false)
//     const [bulkPassengerStatus, setBulkPassengerStatus] = useState('confirmed')
//     const [bulkPassengerPrice, setBulkPassengerPrice] = useState(0)
//     const [bulkPassengerLoading, setBulkPassengerLoading] = useState(false)
//     const [affectedPassengerCount, setAffectedPassengerCount] = useState(0)
//     const [bulkStatusSeatCount, setBulkStatusSeatCount] = useState(1)

//     // Search filter states
//     const [originFilter, setOriginFilter] = useState('')
//     const [destinationFilter, setDestinationFilter] = useState('')
//     const [dateFilter, setDateFilter] = useState('')
//     const [pnrFilter, setPnrFilter] = useState('')
//     const [flightNumberFilter, setFlightNumberFilter] = useState('')
//     const [filteredData, setFilteredData] = useState([])
//     // Add these state variables
//     const [uniqueOrigins, setUniqueOrigins] = useState([])
//     const [uniqueDestinations, setUniqueDestinations] = useState([])

//     // Function to calculate passenger counts
//     const calculatePassengerCounts = (inventoryDate, passengers) => {
//         if (!inventoryDate) return { sold: 0, hold: 0, available: 0 }

//         const passengerList = passengers || []
//         const sold = passengerList.filter((p) => p.status === 'confirmed').length
//         const hold = passengerList.filter((p) => p.status === 'hold').length
//         const totalSeats = inventoryDate.seats || 0
//         const available = totalSeats - sold - hold

//         return { sold, hold, available }
//     }

//     // Event handler for passenger updates
//     useEffect(() => {
//         const handler = (e) => {
//             const { inventoryDateId, passengers } = e.detail
//             const inventoryDate = inventoryDates.find((d) => d._id === inventoryDateId || d.inventoryDateId === inventoryDateId)
//             const { sold, hold, available } = calculatePassengerCounts(inventoryDate, passengers)

//             setPassengerCounts((prev) => ({
//                 ...prev,
//                 [inventoryDateId]: { sold, hold, available },
//             }))
//         }

//         window.addEventListener('passengerUpdated', handler)
//         return () => window.removeEventListener('passengerUpdated', handler)
//     }, [inventoryDates])

//     // Filter functions
//     // Auto-filter function (runs whenever filter values change)
//     const applyFilters = () => {
//         if (!inventoryDates || !Array.isArray(inventoryDates)) return inventoryDates

//         return inventoryDates.filter((item) => {
//             // Origin filter - check both fromCity and fromCode
//             if (originFilter && !item.fromCity?.toLowerCase().includes(originFilter.toLowerCase()) && !item.fromCode?.toLowerCase().includes(originFilter.toLowerCase())) {
//                 return false
//             }

//             // Destination filter - check both toCity and toCode
//             if (
//                 destinationFilter &&
//                 !item.toCity?.toLowerCase().includes(destinationFilter.toLowerCase()) &&
//                 !item.toCode?.toLowerCase().includes(destinationFilter.toLowerCase())
//             ) {
//                 return false
//             }

//             // Date filter - handle date comparison properly
//             if (dateFilter) {
//                 try {
//                     const filterDate = new Date(dateFilter).toDateString()
//                     const itemDate = new Date(item.travelDate).toDateString()
//                     if (itemDate !== filterDate) return false
//                 } catch (error) {
//                     console.error('Date parsing error:', error)
//                     return false
//                 }
//             }

//             // PNR filter
//             if (pnrFilter && !item.pnr?.toLowerCase().includes(pnrFilter.toLowerCase())) {
//                 return false
//             }

//             // Flight number filter (searching airlineNumber)
//             // console.log('Filtering by flight number:', item.airlineNumber)
//             if (flightNumberFilter) {
//                 const search = flightNumberFilter.toLowerCase()

//                 const airlineValue = item.airlineNumber

//                 let match = false

//                 if (Array.isArray(airlineValue)) {
//                     // If airlineNumber is an array
//                     match = airlineValue.some((v) => String(v).toLowerCase().includes(search))
//                 } else if (airlineValue !== null && airlineValue !== undefined) {
//                     // If airlineNumber is string or number
//                     match = String(airlineValue).toLowerCase().includes(search)
//                 }

//                 if (!match) return false
//             }

//             return true
//         })
//     }

//     // Remove handleSearch function and use auto-filtering
//     useEffect(() => {
//         const filtered = applyFilters()
//         setFilteredData(filtered)
//     }, [originFilter, destinationFilter, dateFilter, pnrFilter, flightNumberFilter, inventoryDates])

//     const handleReset = () => {
//         setOriginFilter('')
//         setDestinationFilter('')
//         setDateFilter('')
//         setPnrFilter('')
//         setFlightNumberFilter('')
//         // Don't reset filteredData - it will auto-update via useEffect
//     }

//     const handleSendEmail = async (selectedPassengers, emailData) => {
//         if (selectedPassengers.length === 0) {
//             alert('Please select at least one passenger')
//             return
//         }

//         const validPassengerIds = selectedPassengers.filter((p) => p._id).map((p) => p._id)

//         if (!validPassengerIds.length) {
//             alert('Selected passengers are not saved yet')
//             return
//         }

//         try {
//             const endpoint = emailType === 'INVOICE' ? '/passengers/email/send-invoice' : '/passengers/email/send'

//             await AxiosInstance.post(endpoint, {
//                 inventoryId: activeInventoryId,
//                 inventoryDateId: activeInventoryDateId,
//                 passengerIds: validPassengerIds,
//                 emailData: emailData, // Pass the custom email data
//             })

//             alert(emailType === 'INVOICE' ? 'Invoice email sent successfully' : 'Email sent successfully')

//             // Refresh passenger data to update email status
//             const res = await AxiosInstance.get(`/passengers/${activeInventoryId}/date/${activeInventoryDateId}/passengers`)
//             setEmailPassengers(normalizePassengers(res))

//             setEmailModalOpen(false)
//             setSelectedPassengers([])
//             setEmailType('PASSENGER')
//         } catch (err) {
//             console.error(err)
//             alert(err.response?.data?.message || 'Email failed')
//         }
//     }

//     // Function to handle PNR status click
//     const handlePnrStatusClick = async (inventoryDateId) => {
//         const currentStatus = pnrStatuses[inventoryDateId] || 'available'
//         const statusOrder = ['available', 'uploaded', 'booked']
//         const nextStatus = statusOrder[(statusOrder.indexOf(currentStatus) + 1) % statusOrder.length]

//         // Instant UI update
//         setPnrStatuses((prev) => ({
//             ...prev,
//             [inventoryDateId]: nextStatus,
//         }))

//         try {
//             await AxiosInstance.put(`/series/date/${inventoryDateId}/pnr-status`, { pnrStatus: nextStatus })
//         } catch (err) {
//             console.error(err)
//             alert('Failed to update PNR status')
//         }
//     }

//     // Function to render the PNR status icon
//     // const renderPnrStatusIcon = (status) => {
//     //     switch (status) {
//     //         case 'booked':
//     //             return <span className="text-xl text-green-600">✅</span>
//     //         case 'uploaded':
//     //             return <span className="text-xl text-orange-600">🔴</span>
//     //         case 'available':
//     //         default:
//     //             return <span className="text-xl text-red-600">❌</span>
//     //     }
//     // }
//     const renderPnrStatusIcon = (status) => {
//         switch (status) {
//             case 'booked':
//                 // return <span className="text-xl text-green-600">✅</span>
//                 return <Check size={24} className="bg-green-500 text-white" />
//             case 'uploaded':
//                 // return <span className="text-xl text-orange-600">🔴</span>
//                 return <Upload size={24} className="bg-blue-500 text-white" />
//             case 'available':
//             default:
//                 // return <span className="text-xl text-red-600">❌</span>
//                 return <X size={24} className="bg-red-500 text-white" />
//         }
//     }

//     // Function for tooltip text
//     const getPnrStatusTooltip = (status) => {
//         switch (status) {
//             case 'booked':
//                 return 'PNR Booked'
//             case 'uploaded':
//                 return 'PNR Uploaded'
//             case 'available':
//             default:
//                 return 'Booking Available'
//         }
//     }

//     useEffect(() => {
//         const fetchUsers = async () => {
//             try {
//                 const res = await AxiosInstance.get('/users')
//                 setUsers(res.data?.users || [])
//             } catch (err) {
//                 console.error('Failed to fetch users', err)
//             }
//         }
//         fetchUsers()
//     }, [])

//     // Updated fetchInventoryDates function to calculate initial passenger counts
//     useEffect(() => {
//         const fetchInventoryDates = async () => {
//             try {
//                 setLoading(true)
//                 const res = await AxiosInstance.get(`/series/inventory/completed-list`)
//                 const data = res.data || []
//                 console.log('Fetched Completed Inventory Dates:', data)
//                 // console.log('Response Data:', res.data)
//                 setInventoryDates(data)
//                 setTotalPages(res.data?.count || 1)

//                 // Calculate initial passenger counts and PNR statuses
//                 if (Array.isArray(data)) {
//                     const initialCounts = {}
//                     const initialStatuses = {}

//                     // Fetch passenger counts for each inventory date
//                     const countPromises = data.map(async (item) => {
//                         try {
//                             const passengerRes = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)
//                             const passengers = normalizePassengers(passengerRes)

//                             const sold = passengers.filter((p) => p.status === 'confirmed').length
//                             const hold = passengers.filter((p) => p.status === 'hold').length
//                             const totalSeats = item.seats || 0
//                             const available = totalSeats - sold - hold

//                             initialCounts[item.inventoryDateId] = { sold, hold, available }

//                             // Initialize PNR status from the item
//                             initialStatuses[item.inventoryDateId] = item.pnrStatus || item.pnr_status || item.pnrStatuses || 'available'
//                         } catch (err) {
//                             console.error(`Failed to fetch passengers for ${item.inventoryDateId}:`, err)
//                             // Use default values if fetch fails
//                             initialCounts[item.inventoryDateId] = {
//                                 sold: item.sold || 0,
//                                 hold: item.hold || 0,
//                                 available: (item.seats || 0) - (item.sold || 0) - (item.hold || 0),
//                             }

//                             // Initialize PNR status with default
//                             initialStatuses[item.inventoryDateId] = 'available'
//                         }
//                     })

//                     await Promise.all(countPromises)
//                     setPassengerCounts(initialCounts)
//                     setPnrStatuses(initialStatuses)

//                     console.log('Initialized PNR Statuses:', initialStatuses)
//                 }
//             } catch (error) {
//                 console.error('Fetch Inventory Dates Error:', error)
//                 setInventoryDates([])
//             } finally {
//                 setLoading(false)
//             }
//         }
//         fetchInventoryDates()
//     }, [page])

//     const normalizePassengers = (res) => {
//         if (Array.isArray(res.data)) return res.data
//         if (Array.isArray(res.data?.data)) return res.data.data
//         return []
//     }

//     const toggleRow = (rowId) => {
//         setExpandedRow((prev) => (prev === rowId ? null : rowId))
//     }

//     // NEW: Handle inventory date selection
//     const handleSelectInventoryDate = (inventoryDateId, isSelected) => {
//         const newSelected = new Set(selectedInventoryDates)
//         if (isSelected) {
//             newSelected.add(inventoryDateId)
//         } else {
//             newSelected.delete(inventoryDateId)
//         }
//         setSelectedInventoryDates(newSelected)
//     }

//     // NEW: Select all inventory dates
//     const handleSelectAllInventoryDates = (e) => {
//         if (e.target.checked && inventoryDates?.length > 0) {
//             const allIds = inventoryDates.map((date) => date.inventoryDateId).filter((id) => id)
//             setSelectedInventoryDates(new Set(allIds))
//         } else {
//             setSelectedInventoryDates(new Set())
//         }
//     }

//     // NEW: Check if all inventory dates are selected
//     const isAllInventoryDatesSelected = () => {
//         return inventoryDates?.length > 0 && selectedInventoryDates.size === inventoryDates.length
//     }

//     // NEW: Check if any inventory date is selected
//     const hasSelectedInventoryDates = selectedInventoryDates.size > 0

//     // NEW: Count total seats for selected inventory dates
//     const countTotalSeatsForSelectedDates = () => {
//         if (!hasSelectedInventoryDates || !inventoryDates) return 0

//         let totalSeats = 0
//         Array.from(selectedInventoryDates).forEach((dateId) => {
//             const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
//             if (inventoryDate) {
//                 totalSeats += inventoryDate.seats || 0
//             }
//         })
//         return totalSeats
//     }

//     // NEW: Get available seats for status update
//     const getAvailableSeatsForSelectedDates = () => {
//         if (!hasSelectedInventoryDates || !inventoryDates) return 0

//         let availableSeats = 0
//         Array.from(selectedInventoryDates).forEach((dateId) => {
//             const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
//             if (inventoryDate) {
//                 const totalSeats = inventoryDate.seats || 0
//                 const { sold = 0, hold = 0 } = passengerCounts[dateId] || {}
//                 availableSeats += totalSeats - sold - hold
//             }
//         })
//         return availableSeats
//     }

//     // NEW: Bulk update passenger price for ALL seat rows (including empty)
//     const handleBulkPassengerPriceUpdate = async () => {
//         if (!hasSelectedInventoryDates) {
//             alert('Please select at least one inventory date')
//             return
//         }

//         if (!bulkPassengerPrice || bulkPassengerPrice <= 0) {
//             alert('Please enter a valid price')
//             return
//         }

//         setBulkPassengerLoading(true)
//         try {
//             const totalUpdated = []

//             for (const inventoryDateId of Array.from(selectedInventoryDates)) {
//                 try {
//                     // Get inventory date details
//                     const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === inventoryDateId)
//                     if (!inventoryDate) continue

//                     // Get current passengers for this inventory date
//                     const res = await AxiosInstance.get(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDateId}/passengers`)
//                     const existingPassengers = normalizePassengers(res)

//                     const totalSeats = inventoryDate.seats || 0

//                     // First, update existing passengers
//                     const existingUpdates = existingPassengers
//                         .filter((p) => p._id)
//                         .map(async (passenger) => {
//                             const updatedPassenger = {
//                                 ...passenger,
//                                 price: bulkPassengerPrice,
//                             }
//                             await AxiosInstance.put(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDateId}/passengers/${passenger._id}`, updatedPassenger)
//                             return passenger._id
//                         })

//                     const existingIds = await Promise.all(existingUpdates)
//                     totalUpdated.push(...existingIds)

//                     // Create empty passengers for remaining seats
//                     const currentPassengerCount = existingPassengers.length
//                     if (currentPassengerCount < totalSeats) {
//                         for (let i = currentPassengerCount; i < totalSeats; i++) {
//                             const seatNumber = currentPassengerCount + i + 1
//                             const emptyPassenger = {
//                                 type: 'adult',
//                                 title: 'Mr',
//                                 firstName: '',
//                                 lastName: '',
//                                 price: bulkPassengerPrice,
//                                 seat: `A${seatNumber}`,
//                                 status: 'backend',
//                                 emailStatus: 'pending',
//                                 refId: `AMT${seatNumber}`,
//                             }

//                             try {
//                                 const response = await AxiosInstance.post(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDateId}/passengers`, emptyPassenger)
//                                 if (response.data?._id) {
//                                     totalUpdated.push(response.data._id)
//                                 }
//                             } catch (err) {
//                                 console.error(`Failed to create empty passenger for seat ${emptyPassenger.seat}:`, err)
//                             }
//                         }
//                     }
//                 } catch (err) {
//                     console.error(`Failed to update passengers for date ${inventoryDateId}:`, err)
//                 }
//             }

//             alert(`Updated/Created price for ${totalUpdated.length} seat(s) to ₹${bulkPassengerPrice} across ${selectedInventoryDates.size} inventory date(s)`)
//             setShowBulkPassengerPriceModal(false)

//             // Clear selections
//             setSelectedInventoryDates(new Set())

//             // Refresh data
//             const res = await AxiosInstance.get(`/series/inventory/completed-list`)
//             setInventoryDates(res.data || [])

//             // Update passenger counts
//             const newCounts = { ...passengerCounts }
//             Array.from(selectedInventoryDates).forEach((dateId) => {
//                 const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
//                 if (inventoryDate) {
//                     newCounts[dateId] = calculatePassengerCounts(inventoryDate, [])
//                 }
//             })
//             setPassengerCounts(newCounts)
//         } catch (error) {
//             console.error('Bulk price update failed:', error)
//             alert('Failed to update prices')
//         } finally {
//             setBulkPassengerLoading(false)
//         }
//     }

//     // NEW: Bulk update passenger status for specific number of seats
//     const handleBulkPassengerStatusUpdate = async () => {
//         if (!hasSelectedInventoryDates) {
//             alert('Please select at least one inventory date')
//             return
//         }

//         if (!bulkStatusSeatCount || bulkStatusSeatCount <= 0) {
//             alert('Please enter a valid number of seats')
//             return
//         }

//         const availableSeats = getAvailableSeatsForSelectedDates()
//         if (bulkStatusSeatCount > availableSeats) {
//             alert(`Only ${availableSeats} seats are available for status update`)
//             return
//         }

//         setBulkPassengerLoading(true)
//         try {
//             let seatsRemaining = bulkStatusSeatCount
//             const totalUpdated = []

//             // Process inventory dates in chronological order
//             const sortedDates = Array.from(selectedInventoryDates)
//                 .map((dateId) => inventoryDates.find((d) => d.inventoryDateId === dateId))
//                 .filter((date) => date)
//                 .sort((a, b) => new Date(a.travelDate) - new Date(b.travelDate))

//             for (const inventoryDate of sortedDates) {
//                 if (seatsRemaining <= 0) break

//                 try {
//                     // Get current passengers for this inventory date
//                     const res = await AxiosInstance.get(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers`)
//                     const existingPassengers = normalizePassengers(res)

//                     const totalSeats = inventoryDate.seats || 0
//                     const currentPassengerCount = existingPassengers.length
//                     const availableSlots = totalSeats - currentPassengerCount

//                     // First, update existing passengers if needed
//                     if (seatsRemaining > 0 && existingPassengers.length > 0) {
//                         const existingUpdates = existingPassengers
//                             .slice(0, Math.min(seatsRemaining, existingPassengers.length))
//                             .map(async (passenger) => {
//                                 if (passenger._id) {
//                                     const updatedPassenger = {
//                                         ...passenger,
//                                         status: bulkPassengerStatus,
//                                     }
//                                     await AxiosInstance.put(
//                                         `/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers/${passenger._id}`,
//                                         updatedPassenger
//                                     )
//                                     seatsRemaining--
//                                     return passenger._id
//                                 }
//                                 return null
//                             })
//                             .filter((p) => p !== null)

//                         const existingIds = await Promise.all(existingUpdates)
//                         totalUpdated.push(...existingIds)
//                     }

//                     // Then create new passengers for remaining seats
//                     if (seatsRemaining > 0 && availableSlots > 0) {
//                         const seatsToCreate = Math.min(seatsRemaining, availableSlots)

//                         for (let i = 0; i < seatsToCreate; i++) {
//                             const seatNumber = currentPassengerCount + i + 1
//                             const newPassenger = {
//                                 type: 'adult',
//                                 title: 'Mr',
//                                 firstName: '',
//                                 lastName: '',
//                                 price: inventoryDate.basePrice || 0,
//                                 seat: `A${seatNumber}`,
//                                 status: bulkPassengerStatus,
//                                 emailStatus: 'pending',
//                                 refId: `AMT${seatNumber}`,
//                             }

//                             try {
//                                 const response = await AxiosInstance.post(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers`, newPassenger)
//                                 if (response.data?._id) {
//                                     totalUpdated.push(response.data._id)
//                                     seatsRemaining--
//                                 }
//                             } catch (err) {
//                                 console.error(`Failed to create passenger for seat ${newPassenger.seat}:`, err)
//                             }
//                         }
//                     }
//                 } catch (err) {
//                     console.error(`Failed to update passengers for date ${inventoryDate.inventoryDateId}:`, err)
//                 }
//             }

//             // Update local passenger counts
//             const newPassengerCounts = { ...passengerCounts }
//             Array.from(selectedInventoryDates).forEach((dateId) => {
//                 const inventoryDate = inventoryDates.find((d) => d.inventoryDateId === dateId)
//                 if (inventoryDate) {
//                     const { sold, hold, available } = calculatePassengerCounts(inventoryDate, [])
//                     newPassengerCounts[dateId] = { sold, hold, available }
//                 }
//             })
//             setPassengerCounts(newPassengerCounts)

//             alert(`Updated status for ${totalUpdated.length} seat(s) to "${bulkPassengerStatus}" across ${selectedInventoryDates.size} inventory date(s)`)
//             setShowBulkPassengerStatusModal(false)

//             // Clear selections and reset seat count
//             setSelectedInventoryDates(new Set())
//             setBulkStatusSeatCount(1)

//             // Refresh data
//             const res = await AxiosInstance.get(`/series/inventory/completed-list`)
//             setInventoryDates(res.data || [])
//         } catch (error) {
//             console.error('Bulk passenger status update failed:', error)
//             alert('Failed to update passenger statuses')
//         } finally {
//             setBulkPassengerLoading(false)
//         }
//     }

//     // NEW: Open bulk status modal
//     const openBulkPassengerStatusModal = () => {
//         const availableSeats = getAvailableSeatsForSelectedDates()
//         setAffectedPassengerCount(availableSeats)
//         setBulkStatusSeatCount(Math.min(1, availableSeats))
//         setShowBulkPassengerStatusModal(true)
//     }

//     // NEW: Open bulk price modal
//     const openBulkPassengerPriceModal = () => {
//         const totalSeats = countTotalSeatsForSelectedDates()
//         setAffectedPassengerCount(totalSeats)
//         // Set default price to first selected inventory's base price
//         const firstDate = inventoryDates.find((d) => selectedInventoryDates.has(d.inventoryDateId))
//         setBulkPassengerPrice(firstDate?.basePrice || 0)
//         setShowBulkPassengerPriceModal(true)
//     }

//     if (loading) return <div className="p-6">Loading completed fares...</div>

//     const generateExcel = async (inventoryDate) => {
//         try {
//             const res = await AxiosInstance.get(`/passengers/${inventoryDate.inventoryId}/date/${inventoryDate.inventoryDateId}/passengers`)
//             const passengers = normalizePassengers(res)

//             if (!passengers.length) {
//                 alert('No passengers found')
//                 return
//             }

//             // Calculate passenger counts
//             let sold = 0,
//                 hold = 0,
//                 totalInfants = 0,
//                 totalInfantPrice = 0
//             passengers.forEach((p) => {
//                 if (p.status === 'confirmed') sold++
//                 if (p.status === 'hold') hold++

//                 // Count infants
//                 if (p.infant && p.infant.firstName) {
//                     totalInfants++
//                     totalInfantPrice += Number(p.infant.price) || 0
//                 }
//             })

//             const totalSeats = inventoryDate.seats || 0
//             const available = totalSeats - sold - hold

//             const ws = {}
//             const colors = {
//                 primary: '1E293B',
//                 secondary: '64748B',
//                 border: 'E2E8F0',
//                 rowAlt: 'F8FAFC',
//                 white: 'FFFFFF',
//             }

//             const styleHeaderMain = {
//                 font: { bold: true, sz: 20, color: { rgb: colors.primary } },
//                 alignment: { horizontal: 'center', vertical: 'center' },
//             }

//             const styleTableHead = {
//                 font: { bold: true, color: { rgb: colors.white }, sz: 11 },
//                 fill: { fgColor: { rgb: colors.primary } },
//                 alignment: { horizontal: 'center', vertical: 'center' },
//                 border: {
//                     top: { style: 'thin', color: { rgb: colors.primary } },
//                     bottom: { style: 'thin', color: { rgb: colors.primary } },
//                 },
//             }

//             const styleDataCell = (isAlt) => ({
//                 font: { sz: 10, color: { rgb: '334155' } },
//                 fill: { fgColor: { rgb: isAlt ? colors.rowAlt : colors.white } },
//                 alignment: { vertical: 'center', horizontal: 'left', indent: 1 },
//                 border: { bottom: { style: 'thin', color: { rgb: colors.border } } },
//             })

//             const styleInfantRow = (isAlt) => ({
//                 font: { sz: 9, color: { rgb: 'DC2626' }, italic: true },
//                 fill: { fgColor: { rgb: isAlt ? 'FEE2E2' : 'FEF2F2' } },
//                 alignment: { vertical: 'center', horizontal: 'left', indent: 3 },
//                 border: { bottom: { style: 'thin', color: { rgb: colors.border } } },
//             })

//             ws['A1'] = { v: 'COMPLETED FARE - PASSENGER MANIFEST REPORT', s: styleHeaderMain }
//             ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }]

//             // Metadata Block (Top Left)
//             const metadata = [
//                 ['AIRLINE', `${inventoryDate.airlineName} (${inventoryDate.airlineCode}-${inventoryDate.airlineNumber})`],
//                 ['SECTOR', `${inventoryDate.fromCity} (${inventoryDate.fromCode}) ➔ ${inventoryDate.toCity} (${inventoryDate.toCode})`],
//                 ['TRAVEL DATE', new Date(inventoryDate.travelDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })],
//                 ['PNR STATUS', inventoryDate.pnr || 'NOT ASSIGNED'],
//                 ['FARE ID', inventoryDate.fareId || 'N/A'],
//             ]

//             metadata.forEach((row, i) => {
//                 ws[`A${i + 3}`] = { v: row[0], s: { font: { bold: true, color: { rgb: colors.secondary }, sz: 9 } } }
//                 ws[`B${i + 3}`] = { v: row[1], s: { font: { bold: true, color: { rgb: '000000' } } } }
//             })

//             // Table Headers (Row 9 - after metadata)
//             const headers = ['S.NO', 'SEAT', 'PASSENGER NAME', 'TYPE', 'PRICE', 'STATUS', 'EMAIL', 'REF ID', 'INFANT NAME', 'INFANT DOB']
//             const startRow = metadata.length + 5 // Adjust based on metadata rows

//             headers.forEach((h, i) => {
//                 ws[XLSX.utils.encode_cell({ r: startRow, c: i })] = { v: h, s: styleTableHead }
//             })

//             // Data Rows
//             let rowIndex = startRow + 1

//             passengers.forEach((p, idx) => {
//                 const isAlt = idx % 2 !== 0
//                 const currentStyle = styleDataCell(isAlt)
//                 const infantStyle = styleInfantRow(isAlt)

//                 // Adult/Child Passenger Row
//                 const passengerName = `${p.title} ${p.firstName} ${p.lastName}`.toUpperCase()
//                 const passengerType = p.type.toUpperCase()

//                 // Check if passenger has infant
//                 const hasInfant = p.infant && p.infant.firstName && p.infant.dob

//                 const rowData = [
//                     idx + 1,
//                     p.seat || '-',
//                     passengerName,
//                     passengerType,
//                     Number(p.price),
//                     p.status.toUpperCase(),
//                     p.emailStatus.toUpperCase(),
//                     p.refId || '-',
//                     hasInfant ? `${p.infant.title} ${p.infant.firstName} ${p.infant.lastName || ''}`.toUpperCase() : '-',
//                     hasInfant ? (p.infant.dob ? new Date(p.infant.dob).toLocaleDateString('en-GB') : '-') : '-',
//                 ]

//                 rowData.forEach((val, c) => {
//                     ws[XLSX.utils.encode_cell({ r: rowIndex, c: c })] = {
//                         v: val,
//                         t: typeof val === 'number' ? 'n' : 's',
//                         z: c === 4 ? '₹#,##0.00' : undefined,
//                         s: currentStyle,
//                     }
//                 })

//                 rowIndex++

//                 // Add infant price row if infant exists
//                 if (hasInfant && p.infant.price) {
//                     const infantPriceRow = ['', '', `(Infant attached to ${passengerName})`, 'INFANT', Number(p.infant.price), 'INCLUDED', '', '', '', '']

//                     infantPriceRow.forEach((val, c) => {
//                         ws[XLSX.utils.encode_cell({ r: rowIndex, c: c })] = {
//                             v: val,
//                             t: typeof val === 'number' ? 'n' : 's',
//                             z: c === 4 ? '₹#,##0.00' : undefined,
//                             s: infantStyle,
//                         }
//                     })

//                     rowIndex++
//                 }
//             })

//             // Calculate total adult/child price
//             const totalPassengerPrice = passengers.reduce((sum, p) => sum + (Number(p.price) || 0), 0)

//             // Summary Dashboard (Bottom Right)
//             const sRow = rowIndex + 2
//             const summary = [
//                 ['TOTAL CAPACITY', totalSeats],
//                 ['CONFIRMED', sold],
//                 ['ON HOLD', hold],
//                 ['VACANT SEATS', available],
//                 ['TOTAL INFANTS', totalInfants],
//                 ['TOTAL INFANT PRICE', totalInfantPrice],
//                 ['TOTAL PASSENGER PRICE', totalPassengerPrice],
//                 ['GRAND TOTAL PRICE', totalPassengerPrice + totalInfantPrice],
//             ]

//             summary.forEach((item, i) => {
//                 ws[`G${sRow + i}`] = {
//                     v: item[0],
//                     s: {
//                         font: {
//                             bold: true,
//                             color: { rgb: colors.secondary },
//                         },
//                         alignment: { horizontal: 'right' },
//                     },
//                 }
//                 ws[`H${sRow + i}`] = {
//                     v: item[1],
//                     s: {
//                         font: {
//                             bold: true,
//                             sz: 11,
//                         },
//                         alignment: { horizontal: 'right' },
//                         fill: {
//                             fgColor: {
//                                 rgb:
//                                     i === 3
//                                         ? 'DCFCE7' // Vacant seats - green tint
//                                         : i === 4
//                                           ? 'FEF3C7' // Infants count - yellow tint
//                                           : i === 5
//                                             ? 'FCE7F3' // Infant price - pink tint
//                                             : i === 6
//                                               ? 'DBEAFE' // Passenger price - blue tint
//                                               : i === 7
//                                                 ? 'BBF7D0' // Grand total - bright green tint
//                                                 : 'F1F5F9', // Default - light gray
//                             },
//                         },
//                     },
//                 }
//             })

//             // Column widths
//             ws['!cols'] = [
//                 { wch: 6 }, // S.NO
//                 { wch: 10 }, // SEAT
//                 { wch: 30 }, // PASSENGER NAME
//                 { wch: 10 }, // TYPE
//                 { wch: 12 }, // PRICE
//                 { wch: 15 }, // STATUS
//                 { wch: 15 }, // EMAIL
//                 { wch: 18 }, // REF ID
//                 { wch: 25 }, // INFANT NAME
//                 { wch: 15 }, // INFANT DOB
//             ]

//             const lastRow = sRow + summary.length
//             ws['!ref'] = `A1:J${lastRow}`

//             const wb = XLSX.utils.book_new()
//             XLSX.utils.book_append_sheet(wb, ws, 'Completed_Manifest')

//             const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array', cellStyles: true })

//             // Format filename: Completed-PNR-FAREID-DATE
//             const pnr = inventoryDate.pnr ? inventoryDate.pnr.trim().replace(/\s+/g, '-') : 'NO-PNR'
//             const fareId = inventoryDate.fareId ? inventoryDate.fareId.trim().replace(/\s+/g, '-') : 'NO-FAREID'
//             const travelDate = new Date(inventoryDate.travelDate).toISOString().split('T')[0].replace(/-/g, '')
//             const airlineCode = inventoryDate.airlineCode ? inventoryDate.airlineCode.trim() : ''

//             saveAs(
//                 new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
//                 `Completed-${airlineCode}-${pnr}-${fareId}-${travelDate}.xlsx`
//             )
//         } catch (err) {
//             console.error(err)
//             alert('Failed to generate premium Excel report.')
//         }
//     }

//     return (
//         <div className="p-6">
//             <h1 className="mb-4 text-2xl font-bold">Completed Fare List</h1>

//             {/* COMPACT SEARCH/FILTER SECTION */}
//             <div className="mb-6 rounded-lg border bg-white p-4 shadow-sm">
//                 <div className="flex flex-wrap items-center gap-3">
//                     {/* Search Icon */}
//                     <div className="text-gray-500">
//                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//                             <path
//                                 fillRule="evenodd"
//                                 d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
//                                 clipRule="evenodd"
//                             />
//                         </svg>
//                     </div>

//                     {/* Origin City with Datalist */}
//                     <div className="min-w-[140px] flex-1">
//                         <input
//                             type="text"
//                             list="originCities"
//                             placeholder="Origin City"
//                             value={originFilter}
//                             onChange={(e) => setOriginFilter(e.target.value)}
//                             className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                         />
//                         <datalist id="originCities">
//                             {uniqueOrigins.map((city, index) => (
//                                 <option key={`origin-${index}`} value={city} />
//                             ))}
//                         </datalist>
//                     </div>

//                     {/* Destination City with Datalist */}
//                     <div className="min-w-[140px] flex-1">
//                         <input
//                             type="text"
//                             list="destinationCities"
//                             placeholder="Destination City"
//                             value={destinationFilter}
//                             onChange={(e) => setDestinationFilter(e.target.value)}
//                             className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                         />
//                         <datalist id="destinationCities">
//                             {uniqueDestinations.map((city, index) => (
//                                 <option key={`dest-${index}`} value={city} />
//                             ))}
//                         </datalist>
//                     </div>

//                     {/* Travel Date */}
//                     <div className="min-w-[140px] flex-1">
//                         <input
//                             type="date"
//                             value={dateFilter}
//                             onChange={(e) => setDateFilter(e.target.value)}
//                             className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                         />
//                     </div>

//                     {/* PNR */}
//                     <div className="min-w-[120px] flex-1">
//                         <input
//                             type="text"
//                             placeholder="PNR"
//                             value={pnrFilter}
//                             onChange={(e) => setPnrFilter(e.target.value)}
//                             className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                         />
//                     </div>

//                     {/* Flight Number (Airline Number) */}
//                     <div className="min-w-[120px] flex-1">
//                         <input
//                             type="text"
//                             placeholder="Flight No."
//                             value={flightNumberFilter}
//                             onChange={(e) => setFlightNumberFilter(e.target.value)}
//                             className="w-full rounded border px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                         />
//                     </div>

//                     {/* Reset Button Only (No Search Button needed for auto-filter) */}
//                     <div className="flex items-center gap-2">
//                         <button
//                             onClick={handleReset}
//                             className="rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:outline-none"
//                         >
//                             Clear Filters
//                         </button>
//                     </div>
//                 </div>

//                 {/* Show active filter count */}
//                 <div className="mt-2 text-xs text-gray-500">
//                     Showing {(filteredData.length > 0 ? filteredData : inventoryDates).length} of {inventoryDates.length} results
//                     {(originFilter || destinationFilter || dateFilter || pnrFilter || flightNumberFilter) && <span className="ml-2 text-blue-600">(Filters active)</span>}
//                 </div>
//             </div>

//             {/* NEW: Bulk Actions Toolbar for Inventory */}
//             {(hasSelectedInventoryDates || inventoryDates?.length > 0) && (
//                 <div className="mb-4 rounded-lg border bg-blue-50 p-3">
//                     <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-4">
//                             <div className="flex items-center gap-2">
//                                 <input
//                                     type="checkbox"
//                                     id="select-all-inventory"
//                                     checked={isAllInventoryDatesSelected()}
//                                     onChange={handleSelectAllInventoryDates}
//                                     className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                                 />
//                                 <label htmlFor="select-all-inventory" className="text-sm font-medium text-gray-700">
//                                     Select All ({selectedInventoryDates.size} selected)
//                                 </label>
//                             </div>

//                             {hasSelectedInventoryDates && (
//                                 <div className="flex items-center gap-2">
//                                     <button
//                                         onClick={openBulkPassengerStatusModal}
//                                         className="flex items-center gap-1 rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
//                                     >
//                                         <Hash size={14} />
//                                         Update Passenger Status ({selectedInventoryDates.size})
//                                     </button>
//                                     <button
//                                         onClick={openBulkPassengerPriceModal}
//                                         className="flex items-center gap-1 rounded bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-700"
//                                     >
//                                         <DollarSign size={14} />
//                                         Update Passenger Price ({selectedInventoryDates.size})
//                                     </button>
//                                     <button
//                                         onClick={() => setSelectedInventoryDates(new Set())}
//                                         className="rounded bg-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-400"
//                                     >
//                                         Clear Selection
//                                     </button>
//                                 </div>
//                             )}
//                         </div>

//                         {hasSelectedInventoryDates && (
//                             <div className="text-sm font-medium text-blue-700">
//                                 {selectedInventoryDates.size} inventory date(s) selected
//                                 <span className="ml-2 text-gray-600">
//                                     ({countTotalSeatsForSelectedDates()} total seats, {getAvailableSeatsForSelectedDates()} available)
//                                 </span>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             )}

//             <div className="overflow-x-auto border bg-white shadow-md">
//                 <Table>
//                     <TableHeader>
//                         <TableRow className="pointer-events-none border-t border-b border-gray-300 bg-gray-200">
//                             <TableHead className="w-12 border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Select</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">FareId</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-base font-bold">Sector</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-base font-bold">Airline</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Travel Date</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Seats</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Hold</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Sold</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Available</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">PNR</TableHead>
//                             <TableHead className="border-r border-gray-300 px-2 py-3 text-center text-base font-bold">Status</TableHead>
//                             <TableHead className="border-gray-300 px-2 py-3 text-base font-bold">Action</TableHead>
//                         </TableRow>
//                     </TableHeader>

//                     <TableBody>
//                         {(!inventoryDates || inventoryDates.length === 0) && (
//                             <TableRow>
//                                 <TableCell colSpan={12} className="text-center">
//                                     No completed fares found
//                                 </TableCell>
//                             </TableRow>
//                         )}

//                         {/* {inventoryDates.map((item, index) => { */}
//                         {(filteredData.length > 0 ? filteredData : inventoryDates).map((item, index) => {
//                             const totalSeats = item.seats || 0
//                             const { sold = 0, hold = 0, available = 0 } = passengerCounts[item.inventoryDateId] || {}

//                             const uniqueKey = item.inventoryDateId ? `${item.inventoryDateId}-${index}` : `row-${index}`
//                             const pnrStatus = pnrStatuses[item.inventoryDateId] || 'available'
//                             const isSelected = selectedInventoryDates.has(item.inventoryDateId)

//                             return (
//                                 <React.Fragment key={`${uniqueKey}-fragment`}>
//                                     <TableRow className={`hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}>
//                                         {/* Checkbox Cell */}
//                                         <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
//                                             <input
//                                                 type="checkbox"
//                                                 checked={isSelected}
//                                                 onChange={(e) => handleSelectInventoryDate(item.inventoryDateId, e.target.checked)}
//                                                 className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                                             />
//                                         </TableCell>

//                                         <TableCell className="border-r border-gray-300 px-2 py-3 font-semibold">{item.fareId}</TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3">
//                                             <span className="font-bold">{item.fromCity}</span> ({item.departTime}) → <span className="font-bold">{item.toCity}</span> (
//                                             {item.arriveTime})
//                                         </TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3">
//                                             <span className="font-semibold text-blue-700">{item.airlineName}</span> -{item.airlineCode}- {item.airlineNumber}
//                                         </TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3 font-semibold text-red-600">
//                                             {new Date(item.travelDate).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
//                                         </TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3 text-center">
//                                             {' '}
//                                             <span className="border-2 border-gray-300 px-2 py-1 shadow-md">{totalSeats}</span>{' '}
//                                         </TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3 text-center text-orange-600">
//                                             {' '}
//                                             <span className="border-2 border-gray-300 px-2 py-1 shadow-md">{hold}</span>
//                                         </TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3 text-center text-blue-600">
//                                             <span className="border-2 border-gray-300 px-2 py-1 shadow-md">{sold}</span>
//                                         </TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3 text-center font-bold text-green-600">
//                                             {' '}
//                                             <span className="border-2 border-gray-300 px-2 py-1 shadow-md">{available}</span>
//                                         </TableCell>
//                                         <TableCell className="border-r border-gray-300 px-2 py-3 font-bold text-orange-600">
//                                             <span className="border-2 border-gray-300 px-2 py-1 shadow-md">{item.pnr}</span>
//                                         </TableCell>

//                                         <TableCell className="border-r border-gray-300 px-2 py-3">
//                                             <button
//                                                 onClick={() => handlePnrStatusClick(item.inventoryDateId)}
//                                                 className="group relative cursor-pointer rounded p-1 transition-colors hover:bg-gray-100"
//                                                 title={getPnrStatusTooltip(pnrStatus)}
//                                             >
//                                                 {renderPnrStatusIcon(pnrStatus)}
//                                             </button>
//                                         </TableCell>

//                                         <TableCell>
//                                             <div className="flex items-center border border-yellow-300">
//                                                 <button
//                                                     className="cursor-pointer border p-1 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
//                                                     onClick={() => toggleRow(item.inventoryDateId)}
//                                                     title="Passenger details"
//                                                 >
//                                                     <User size={18} />
//                                                 </button>

//                                                 <button
//                                                     className="cursor-pointer border border-blue-200 bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
//                                                     title="Send Email"
//                                                     onClick={async () => {
//                                                         try {
//                                                             const res = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)
//                                                             setEmailPassengers(normalizePassengers(res))
//                                                             setSelectedPassengers([])
//                                                             setActiveInventoryId(item.inventoryId)
//                                                             setActiveInventoryDateId(item.inventoryDateId)
//                                                             setActiveInventoryDate(item) // Store the inventory date object
//                                                             setEmailType('PASSENGER')
//                                                             setEmailModalOpen(true)
//                                                         } catch (err) {
//                                                             alert('Failed to load passengers')
//                                                         }
//                                                     }}
//                                                 >
//                                                     <Mail size={18} />
//                                                 </button>

//                                                 <button
//                                                     className="cursor-pointer border border-green-200 bg-green-50 p-1 text-green-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
//                                                     title="Download Excel"
//                                                     onClick={() => generateExcel(item)}
//                                                 >
//                                                     <File size={18} />
//                                                 </button>
//                                                 <button
//                                                     className="cursor-pointer border border-blue-200 bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
//                                                     title="Send Invoice"
//                                                     onClick={async () => {
//                                                         try {
//                                                             const res = await AxiosInstance.get(`/passengers/${item.inventoryId}/date/${item.inventoryDateId}/passengers`)

//                                                             setEmailPassengers(normalizePassengers(res))
//                                                             setSelectedPassengers([])
//                                                             setActiveInventoryId(item.inventoryId)
//                                                             setActiveInventoryDateId(item.inventoryDateId)
//                                                             setActiveInventoryDate(item) // Store the inventory date object
//                                                             setEmailType('INVOICE')
//                                                             setEmailModalOpen(true)
//                                                         } catch (err) {
//                                                             alert('Failed to load passengers')
//                                                         }
//                                                     }}
//                                                 >
//                                                     <Ticket size={18} />
//                                                 </button>

//                                                 <button
//                                                     className="cursor-pointer border border-blue-200 bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
//                                                     title="Create Log"
//                                                     onClick={async () => {
//                                                         try {
//                                                             const res = await AxiosInstance.post('/logs/create', {
//                                                                 inventoryId: item.inventoryId,
//                                                                 inventoryDateId: item.inventoryDateId,
//                                                                 action: 'COMPLETED_INVENTORY_VIEW',
//                                                             })
//                                                             const logId = res.logId
//                                                             navigate(`/logs/${logId}`)
//                                                             alert('Log created successfully')
//                                                         } catch (err) {
//                                                             console.error(err)
//                                                             alert('Failed to create log')
//                                                         }
//                                                     }}
//                                                 >
//                                                     <Binoculars size={18} />
//                                                 </button>

//                                                 <button
//                                                     className="cursor-pointer border border-blue-200 bg-blue-50 p-1 text-blue-400 transition-transform duration-300 ease-in-out hover:scale-110 active:scale-100"
//                                                     title="Edit Inventory"
//                                                     onClick={() => {
//                                                         navigate(`/series-segment-list/edit-inventory/${item.inventoryId}`)
//                                                     }}
//                                                 >
//                                                     <Pencil size={18} />
//                                                 </button>
//                                             </div>
//                                         </TableCell>
//                                     </TableRow>

//                                     {/* {expandedRow === item.inventoryDateId && ( */}
//                                     {/* // <TableRow className="bg-yellow-50"> */}
//                                     {/* //     <TableCell colSpan={12} className="p-0"> */}
//                                     {/* //         <PassengerList */}
//                                     {/* //             key={`${item._id}-plist`} */}
//                                     {/* //             inventoryId={item.inventoryId} */}
//                                     {/* //             inventoryDateId={item.inventoryDateId} */}
//                                     {/* //             totalSeats={totalSeats} */}
//                                     {/* //             basePrice={item.basePrice} */}
//                                     {/* //             users={users} */}
//                                     {/* //         /> */}
//                                     {/* //     </TableCell> */}
//                                     {/* // </TableRow> */}
//                                     {/* // )} */}
//                                     {expandedRow === item.inventoryDateId && (
//                                         <TableRow className="bg-yellow-50">
//                                             <TableCell colSpan={12} className="p-0">
//                                                 <PassengerList
//                                                     key={`${item._id}-plist`}
//                                                     inventoryId={item.inventoryId}
//                                                     inventoryDateId={item.inventoryDateId}
//                                                     totalSeats={totalSeats}
//                                                     basePrice={item.basePrice}
//                                                     users={users}
//                                                     // ADD THESE PROPS:
//                                                     inventory={item} // Pass the entire inventory item
//                                                     inventoryDate={item} // Pass as inventoryDate too (since your data has everything in one object)
//                                                 />
//                                             </TableCell>
//                                         </TableRow>
//                                     )}
//                                 </React.Fragment>
//                             )
//                         })}
//                     </TableBody>
//                 </Table>
//             </div>

//             {/* Pagination */}
//             <div className="mt-4">
//                 <Pagination page={page} setPage={setPage} totalPage={totalPages} />
//             </div>

//             {/* Bulk Passenger Status Update Modal */}
//             {showBulkPassengerStatusModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//                     <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
//                         <div className="border-b px-4 py-3">
//                             <h3 className="font-semibold text-gray-700">Update Passenger Status for Seats</h3>
//                         </div>
//                         <div className="p-4">
//                             <p className="mb-4 text-sm text-gray-600">
//                                 Update passenger status for seats in <span className="font-semibold">{selectedInventoryDates.size}</span> selected inventory date(s)
//                             </p>
//                             <p className="mb-4 text-sm text-gray-600">
//                                 Available seats for update: <span className="font-semibold">{getAvailableSeatsForSelectedDates()}</span>
//                             </p>

//                             <div className="mb-4">
//                                 <label className="mb-1 block text-sm font-medium text-gray-700">Number of Seats to Update</label>
//                                 <input
//                                     type="number"
//                                     min="1"
//                                     max={getAvailableSeatsForSelectedDates()}
//                                     value={bulkStatusSeatCount}
//                                     onChange={(e) => setBulkStatusSeatCount(Math.min(Number(e.target.value), getAvailableSeatsForSelectedDates()))}
//                                     className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                                     placeholder="Enter number of seats"
//                                 />
//                             </div>

//                             <div className="mb-4">
//                                 <label className="mb-1 block text-sm font-medium text-gray-700">New Passenger Status</label>
//                                 <select
//                                     value={bulkPassengerStatus}
//                                     onChange={(e) => setBulkPassengerStatus(e.target.value)}
//                                     className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                                 >
//                                     <option value="backend">Backend</option>
//                                     <option value="confirmed">Confirmed</option>
//                                     <option value="hold">Hold</option>
//                                     <option value="irop">Irop</option>
//                                     <option value="cancelled">Cancelled</option>
//                                     <option value="refunded">Refunded</option>
//                                     <option value="released">Released</option>
//                                     <option value="ts">TS</option>
//                                     <option value="tj">TJ</option>
//                                     <option value="tbo">TBO</option>
//                                     <option value="f2f">F2F</option>
//                                     <option value="other">Other</option>
//                                 </select>
//                             </div>

//                             <div className="rounded bg-yellow-50 p-3 text-sm text-yellow-800">
//                                 <p className="font-medium">⚠️ How this works:</p>
//                                 <p className="mt-1">1. Updates existing passengers first (if any)</p>
//                                 <p className="mt-1">2. Creates empty passengers for remaining seats</p>
//                                 <p className="mt-1">3. Processes dates in chronological order</p>
//                                 <p className="mt-1 font-semibold">Will affect passenger counts (Sold/Hold/Available).</p>
//                             </div>
//                         </div>
//                         <div className="flex justify-end gap-2 border-t px-4 py-3">
//                             <button onClick={() => setShowBulkPassengerStatusModal(false)} className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
//                                 Cancel
//                             </button>
//                             <button
//                                 onClick={handleBulkPassengerStatusUpdate}
//                                 disabled={bulkPassengerLoading || !bulkStatusSeatCount}
//                                 className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
//                             >
//                                 {bulkPassengerLoading ? 'Updating...' : `Update ${bulkStatusSeatCount} Seat(s)`}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* Bulk Passenger Price Update Modal */}
//             {showBulkPassengerPriceModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//                     <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
//                         <div className="border-b px-4 py-3">
//                             <h3 className="font-semibold text-gray-700">Update Passenger Price for All Seats</h3>
//                         </div>
//                         <div className="p-4">
//                             <p className="mb-4 text-sm text-gray-600">
//                                 Update passenger price for ALL seats in <span className="font-semibold">{selectedInventoryDates.size}</span> selected inventory date(s)
//                             </p>
//                             <p className="mb-4 text-sm text-gray-600">
//                                 Total seats to update: <span className="font-semibold">{countTotalSeatsForSelectedDates()}</span>
//                             </p>

//                             <div className="mb-4">
//                                 <label className="mb-1 block text-sm font-medium text-gray-700">New Passenger Price (₹)</label>
//                                 <input
//                                     type="number"
//                                     value={bulkPassengerPrice}
//                                     onChange={(e) => setBulkPassengerPrice(Number(e.target.value))}
//                                     className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                                     placeholder="Enter new price"
//                                 />
//                             </div>

//                             <div className="rounded bg-yellow-50 p-3 text-sm text-yellow-800">
//                                 <p className="font-medium">⚠️ Important:</p>
//                                 <p className="mt-1">1. Updates price for ALL existing passengers</p>
//                                 <p className="mt-1">2. Creates empty passengers for remaining empty seats</p>
//                                 <p className="mt-1">3. Empty passengers will have:</p>
//                                 <ul className="mt-1 ml-4 list-disc">
//                                     <li>Status: "backend"</li>
//                                     <li>Email Status: "pending"</li>
//                                     <li>Type: "adult"</li>
//                                     <li>Title: "Mr"</li>
//                                     <li>Empty name fields</li>
//                                 </ul>
//                             </div>
//                         </div>
//                         <div className="flex justify-end gap-2 border-t px-4 py-3">
//                             <button onClick={() => setShowBulkPassengerPriceModal(false)} className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
//                                 Cancel
//                             </button>
//                             <button
//                                 onClick={handleBulkPassengerPriceUpdate}
//                                 disabled={bulkPassengerLoading || !bulkPassengerPrice}
//                                 className="rounded bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
//                             >
//                                 {bulkPassengerLoading ? 'Updating...' : `Update ${countTotalSeatsForSelectedDates()} Seats`}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             <EmailPassengerModal
//                 open={emailModalOpen}
//                 passengers={emailPassengers}
//                 selected={selectedPassengers}
//                 setSelected={setSelectedPassengers}
//                 emailType={emailType}
//                 onClose={() => setEmailModalOpen(false)}
//                 onSend={handleSendEmail}
//                 inventoryDate={activeInventoryDate}
//                 inventory={{ seriesId: activeInventoryDate ? { fareId: activeInventoryDate.fareId } : null }}
//             />
//         </div>
//     )
// }

// /* ===========================
//    EMAIL PASSENGER MODAL (UPDATED)
// =========================== */

// function EmailPassengerModal({ open, passengers, selected, setSelected, onClose, onSend, emailType, inventoryDate, inventory }) {
//     const [emailData, setEmailData] = useState({})
//     const [isSending, setIsSending] = useState(false)

//     useEffect(() => {
//         // Initialize email data for each passenger
//         if (passengers.length > 0) {
//             const initialData = {}
//             passengers.forEach((p) => {
//                 // Get travel date from inventoryDate prop
//                 const travelDate = inventoryDate?.travelDate ? new Date(inventoryDate.travelDate).toLocaleDateString('en-IN') : 'N/A'

//                 // Get PNR from inventoryDate
//                 const pnr = inventoryDate?.pnr || 'N/A'

//                 // Get fareId from inventory
//                 const fareId = inventory?.seriesId?.fareId || 'N/A'

//                 // Determine default subject based on email type
//                 let defaultSubject = ''
//                 if (emailType === 'INVOICE') {
//                     defaultSubject = `Invoice - ${p.refId || p._id}`
//                 } else {
//                     defaultSubject = `Inventory Booking / ${fareId} / ${travelDate} / ${pnr} / 1 seat`
//                 }

//                 initialData[p._id] = {
//                     email: p.agentId?.companyEmail || '',
//                     subject: defaultSubject,
//                 }
//             })
//             setEmailData(initialData)
//         }
//     }, [passengers, emailType, inventory, inventoryDate])

//     if (!open) return null

//     const toggle = (p) => {
//         setSelected((prev) => (prev.find((x) => x._id === p._id) ? prev.filter((x) => x._id !== p._id) : [...prev, p]))
//     }

//     const handleEmailChange = (passengerId, email) => {
//         setEmailData((prev) => ({
//             ...prev,
//             [passengerId]: {
//                 ...prev[passengerId],
//                 email,
//             },
//         }))
//     }

//     const handleSubjectChange = (passengerId, subject) => {
//         setEmailData((prev) => ({
//             ...prev,
//             [passengerId]: {
//                 ...prev[passengerId],
//                 subject,
//             },
//         }))
//     }

//     const handleSend = async () => {
//         if (selected.length === 0) {
//             alert('Please select at least one passenger')
//             return
//         }

//         // Validate emails
//         for (const passenger of selected) {
//             const data = emailData[passenger._id]
//             if (!data?.email || !data.email.includes('@')) {
//                 alert(`Please enter a valid email for ${passenger.firstName} ${passenger.lastName}`)
//                 return
//             }
//         }

//         setIsSending(true)
//         try {
//             await onSend(selected, emailData)
//         } finally {
//             setIsSending(false)
//         }
//     }

//     const validPassengers = passengers.filter((p) => p._id)

//     return (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
//             <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
//                 {/* Header */}
//                 <div className="flex items-center justify-between border-b bg-slate-50 px-6 py-4">
//                     <h3 className="text-lg font-bold text-slate-800">{emailType === 'INVOICE' ? 'Send Invoices' : 'Send Passenger Emails'}</h3>
//                     <span className="rounded-full bg-slate-200 px-2 py-1 text-xs font-medium text-slate-500">{selected.length} Selected</span>
//                 </div>

//                 {/* List Body */}
//                 <div className="max-h-[500px] space-y-4 overflow-y-auto bg-slate-50/30 p-6">
//                     {validPassengers.length === 0 ? (
//                         <div className="py-8 text-center text-gray-500">No passengers with valid data found</div>
//                     ) : (
//                         validPassengers.map((p, idx) => {
//                             const isSelected = selected.some((x) => x._id === p._id)
//                             const passengerEmailData = emailData[p._id] || { email: '', subject: '' }

//                             return (
//                                 <div
//                                     key={p._id}
//                                     className={`flex gap-4 rounded-xl border p-4 transition-all duration-200 ${
//                                         isSelected ? 'border-blue-400 bg-white shadow-md' : 'border-slate-200 bg-white/50 opacity-80'
//                                     }`}
//                                 >
//                                     {/* Checkbox Section */}
//                                     <div className="pt-1">
//                                         <input
//                                             type="checkbox"
//                                             className="h-5 w-5 cursor-pointer rounded border-slate-300 text-blue-600 focus:ring-blue-500"
//                                             checked={isSelected}
//                                             onChange={() => toggle(p)}
//                                         />
//                                     </div>

//                                     {/* Content Section */}
//                                     <div className="flex-1 space-y-4">
//                                         {/* Top Row: Name and Meta */}
//                                         <div className="flex items-start justify-between">
//                                             <div>
//                                                 <h4 className="text-base font-bold text-slate-900">
//                                                     {p.title} {p.firstName} {p.lastName}
//                                                 </h4>
//                                                 <div className="mt-1 flex gap-3 text-xs font-medium text-slate-500">
//                                                     <span className="rounded bg-slate-100 px-2 py-0.5">Seat: {p.seat}</span>
//                                                     <span className="rounded bg-slate-100 px-2 py-0.5">Ref: {p.refId}</span>
//                                                     <span
//                                                         className={`rounded px-2 py-0.5 ${
//                                                             (emailType === 'INVOICE' ? p.invoiceEmailStatus : p.emailStatus) === 'sent'
//                                                                 ? 'bg-green-100 text-green-700'
//                                                                 : 'bg-amber-100 text-amber-700'
//                                                         }`}
//                                                     >
//                                                         {emailType === 'INVOICE' ? p.invoiceEmailStatus || 'pending' : p.emailStatus || 'pending'}
//                                                     </span>
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         {/* Editable Fields Grid */}
//                                         <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//                                             {/* Subject Field */}
//                                             <div className="space-y-1">
//                                                 <label className="text-[11px] font-bold tracking-tight text-slate-400 uppercase">Email Subject</label>
//                                                 <input
//                                                     type="text"
//                                                     className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm transition outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
//                                                     value={passengerEmailData.subject}
//                                                     onChange={(e) => handleSubjectChange(p._id, e.target.value)}
//                                                     placeholder="Enter subject..."
//                                                 />
//                                             </div>

//                                             {/* Email Field */}
//                                             <div className="space-y-1">
//                                                 <label className="text-[11px] font-bold tracking-tight text-slate-400 uppercase">Recipient Email</label>
//                                                 <input
//                                                     type="email"
//                                                     className={`w-full rounded-md border px-3 py-1.5 text-sm transition outline-none focus:bg-white focus:ring-2 ${
//                                                         !passengerEmailData.email
//                                                             ? 'border-red-200 bg-red-50 focus:ring-red-100'
//                                                             : 'border-slate-200 bg-slate-50 focus:border-blue-500 focus:ring-blue-100'
//                                                     }`}
//                                                     value={passengerEmailData.email}
//                                                     onChange={(e) => handleEmailChange(p._id, e.target.value)}
//                                                     placeholder="email@company.com"
//                                                 />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             )
//                         })
//                     )}
//                 </div>

//                 {/* Footer */}
//                 <div className="flex items-center justify-end gap-3 border-t bg-slate-50 px-6 py-4">
//                     <button onClick={onClose} className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
//                         Cancel
//                     </button>
//                     <button
//                         onClick={handleSend}
//                         disabled={selected.length === 0 || isSending}
//                         className={`rounded-lg px-6 py-2 text-sm font-bold text-white shadow-md transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-50 ${
//                             emailType === 'INVOICE' ? 'bg-indigo-600 shadow-indigo-200 hover:bg-indigo-700' : 'bg-blue-600 shadow-blue-200 hover:bg-blue-700'
//                         }`}
//                     >
//                         {isSending
//                             ? 'Sending...'
//                             : emailType === 'INVOICE'
//                               ? `Send ${selected.length} Invoice${selected.length > 1 ? 's' : ''}`
//                               : `Send ${selected.length} Email${selected.length > 1 ? 's' : ''}`}
//                     </button>
//                 </div>
//             </div>
//         </div>
//     )
// }

// // Keep the PassengerList component exactly as it was...

// /* ===========================
//    PASSENGER LIST COMPONENT (Remains unchanged)
// =========================== */
// function PassengerList({ inventoryId, inventoryDateId, totalSeats, basePrice, inventory, inventoryDate }) {
//     const [passengers, setPassengers] = useState([])
//     const [loading, setLoading] = useState(true)
//     const [users, setUsers] = useState([])
//     const [editingRows, setEditingRows] = useState({}) // Track which rows are in edit mode
//     const [infantPassengerId, setInfantPassengerId] = useState(null)
//     const [infantForm, setInfantForm] = useState({
//         title: 'Mr',
//         firstName: '',
//         lastName: '',
//         dob: '',
//         price: 1750,
//     })
//     // const depositCalled = useRef(new Set());

//     const [confirmedDeposits, setConfirmedDeposits] = useState(new Set()) // tracks passenger._id

//     const [showUserModal, setShowUserModal] = useState(false)
//     const [selectedUser, setSelectedUser] = useState(null)

//     // NEW STATES FOR BULK OPERATIONS
//     const [selectedPassengerIds, setSelectedPassengerIds] = useState(new Set())
//     const [showBulkPriceModal, setShowBulkPriceModal] = useState(false)
//     const [showBulkStatusModal, setShowBulkStatusModal] = useState(false)
//     const [bulkPrice, setBulkPrice] = useState(basePrice || 0)
//     const [bulkStatus, setBulkStatus] = useState('confirmed')
//     const [bulkActionLoading, setBulkActionLoading] = useState(false)

//     // // Extract data from props or use default values
//     // const inventory = props.inventory || {}
//     // const inventoryDate = props.inventoryDate || {}

//     // // NEW: Add inventory props
//     // const { seriesId, inventoryDates } = inventory || {}
//     // const currentDate = inventoryDates?.find((date) => date._id === inventoryDateId)

//     // // Get the needed fields
//     // const pnr = currentDate?.pnr || ''
//     // // const travelDate = currentDate?.travelDate || ''
//     // const travelDate = currentDate?.travelDate
//     //     ? new Date(currentDate.travelDate).toLocaleDateString('en-GB', {
//     //           day: 'numeric',
//     //           month: 'short',
//     //           year: 'numeric',
//     //       })
//     //     : ''

//     // const fromCode = seriesId?.from?.code || seriesId?.from || ''
//     // const toCode = seriesId?.to?.code || seriesId?.to || ''
//     // Extract data directly from the passed props
//     const pnr = inventory?.pnr || inventoryDate?.pnr || ''

//     // For travel date, handle date formatting properly
//     const travelDateRaw = inventory?.travelDate || inventoryDate?.travelDate || ''
//     const travelDate = travelDateRaw
//         ? new Date(travelDateRaw).toLocaleDateString('en-GB', {
//               day: 'numeric',
//               month: 'short',
//               year: 'numeric',
//           })
//         : ''

//     const fromCode = inventory?.fromCode || ''
//     const toCode = inventory?.toCode || ''

//     // console.log(pnr)
//     // const airlineCode = inventory?.airlineCode || ''
//     // const airlineNumber = inventory?.airlineNumber || ''
//     // const fareId = inventory?.fareId || ''

//     // console.log('dsfs', pnr, travelDate, fromCode, toCode)
//     // console.log(pnr, travelDate, fromCode, toCode)
//     // const airlineCode = seriesId?.airlineCode || ''
//     // const airlineNumber = seriesId?.airlineNumber || ''

//     const normalizePassengers = (res) => {
//         const data = Array.isArray(res.data) ? res.data : Array.isArray(res.data?.data) ? res.data.data : []

//         return data.map((p) => ({
//             ...p,
//             agentId: typeof p.agentId === 'object' ? p.agentId?._id : p.agentId,
//         }))
//     }

//     const addDepositForPassenger = async (passenger) => {
//         if (!passenger._id || confirmedDeposits.has(passenger._id)) return

//         try {
//             // Replace with your endpoint for adding the statement/deposit
//             await AxiosInstance.post(`/agents/deposit/${passenger.agentId}`, {
//                 amount: passenger.price,
//                 paymentMode: 'auto', // or any default
//                 date: new Date().toISOString().split('T')[0],
//                 // remark: `Auto deposit for passenger ${passenger.firstName} ${passenger.lastName}`,
//                 remark: `Auto booking debit for ${passenger.firstName} ${passenger.lastName}${hasValidInfant ? ' + infant' : ''}`,
//             })

//             toast.success(`Deposit added for ${passenger.firstName} ${passenger.lastName}`)

//             setConfirmedDeposits((prev) => new Set(prev).add(passenger._id))
//         } catch (error) {
//             console.error('Failed to add deposit:', error)
//             toast.error(`Failed to add deposit for ${passenger.firstName} ${passenger.lastName}`)
//         }
//     }

//     const openETicket = (passenger) => {
//         window.open(`/e-ticket?pid=${passenger._id}`, '_blank')
//     }

//     const openInvoice = (passenger) => {
//         window.open(`/invoice?pid=${passenger._id}`, '_blank')
//     }

//     useEffect(() => {
//         const fetchPassengers = async () => {
//             try {
//                 const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
//                 const fetchedPassengers = normalizePassengers(res)
//                 console.log(fetchedPassengers)
//                 setPassengers(fetchedPassengers)

//                 // Reset selections when passengers are fetched
//                 setSelectedPassengerIds(new Set())
//             } catch (err) {
//                 console.error(err)
//             } finally {
//                 setLoading(false)
//             }
//         }
//         if (inventoryId && inventoryDateId) fetchPassengers()
//     }, [inventoryId, inventoryDateId])

//     useEffect(() => {
//         passengers.forEach((p) => {
//             if (p._id && p.status === 'confirmed' && p.agentId && !p.depositDone) {
//                 callDepositForPassenger(p)
//             }
//         })
//     }, [passengers])

//     const rows = []
//     for (let i = 0; i < totalSeats; i++) {
//         const existingPassenger = passengers[i]
//         rows.push(
//             existingPassenger
//                 ? { ...existingPassenger, refId: existingPassenger.refId || `AMT${i + 1}` }
//                 : {
//                       type: 'adult',
//                       title: 'Mr',
//                       firstName: '',
//                       lastName: '',
//                       price: basePrice || 0,
//                       seat: `A${i + 1}`,
//                       assignedUser: '',
//                       status: 'backend',
//                       emailStatus: 'pending',
//                       refId: `AMT${i + 1}`,
//                   }
//         )
//     }

//     // NEW: Handle passenger selection
//     const handleSelectPassenger = (passengerId, isSelected) => {
//         const newSelected = new Set(selectedPassengerIds)
//         if (isSelected) {
//             newSelected.add(passengerId)
//         } else {
//             newSelected.delete(passengerId)
//         }
//         setSelectedPassengerIds(newSelected)
//     }

//     // NEW: Select all passengers
//     const handleSelectAll = (e) => {
//         if (e.target.checked) {
//             const allIds = rows
//                 .filter((p) => p._id) // Only select saved passengers
//                 .map((p) => p._id)
//             setSelectedPassengerIds(new Set(allIds))
//         } else {
//             setSelectedPassengerIds(new Set())
//         }
//     }

//     // NEW: Check if all saved passengers are selected
//     const isAllSelected = () => {
//         const savedPassengers = rows.filter((p) => p._id)
//         return savedPassengers.length > 0 && selectedPassengerIds.size === savedPassengers.length
//     }

//     // NEW: Check if any passenger is selected
//     const hasSelectedPassengers = selectedPassengerIds.size > 0

//     // NEW: Bulk price update
//     const handleBulkPriceUpdate = async () => {
//         if (!hasSelectedPassengers) {
//             alert('Please select at least one passenger')
//             return
//         }

//         setBulkActionLoading(true)
//         try {
//             const updatePromises = Array.from(selectedPassengerIds).map(async (passengerId) => {
//                 const passenger = rows.find((p) => p._id === passengerId)
//                 if (passenger) {
//                     await AxiosInstance.put(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passengerId}`, { ...passenger, price: bulkPrice })
//                 }
//             })

//             await Promise.all(updatePromises)

//             // Refresh passengers
//             const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
//             setPassengers(normalizePassengers(res))

//             alert(`Updated price for ${selectedPassengerIds.size} passenger(s) to ₹${bulkPrice}`)
//             setShowBulkPriceModal(false)

//             // Clear selections
//             setSelectedPassengerIds(new Set())
//         } catch (error) {
//             console.error('Bulk price update failed:', error)
//             alert('Failed to update prices')
//         } finally {
//             setBulkActionLoading(false)
//         }
//     }

//     // NEW: Bulk status update
//     const handleBulkStatusUpdate = async () => {
//         if (!hasSelectedPassengers) {
//             alert('Please select at least one passenger')
//             return
//         }

//         setBulkActionLoading(true)
//         try {
//             const updatePromises = Array.from(selectedPassengerIds).map(async (passengerId) => {
//                 const passenger = rows.find((p) => p._id === passengerId)
//                 if (passenger) {
//                     await AxiosInstance.put(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passengerId}`, { ...passenger, status: bulkStatus })
//                 }
//             })

//             await Promise.all(updatePromises)

//             // Refresh passengers
//             const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
//             setPassengers(normalizePassengers(res))

//             alert(`Updated status for ${selectedPassengerIds.size} passenger(s) to ${bulkStatus}`)
//             setShowBulkStatusModal(false)

//             // Clear selections
//             setSelectedPassengerIds(new Set())
//         } catch (error) {
//             console.error('Bulk status update failed:', error)
//             alert('Failed to update statuses')
//         } finally {
//             setBulkActionLoading(false)
//         }
//     }

//     const handleChange = (index, field, value) => {
//         const updated = [...rows]
//         updated[index][field] = value
//         setPassengers(updated)
//     }

//     const handleUpdatePassenger = async (index) => {
//         const passenger = rows[index]
//         try {
//             if (passenger.agentId) {
//                 const selectedAgent = users.find((u) => u._id === passenger.agentId)
//                 if (selectedAgent) {
//                     passenger.agent = {
//                         id: selectedAgent._id,
//                         name: selectedAgent.agentName,
//                         email: selectedAgent.companyEmail,
//                     }
//                 }
//             }

//             let url = `/passengers/${inventoryId}/date/${inventoryDateId}/passengers`
//             if (passenger._id) {
//                 await AxiosInstance.put(`${url}/${passenger._id}`, passenger)
//                 alert(`Passenger ${index + 1} updated`)
//             } else {
//                 await AxiosInstance.post(url, passenger)
//                 alert(`Passenger ${index + 1} saved`)
//             }

//             // Exit edit mode after save
//             setEditingRows((prev) => ({ ...prev, [index]: false }))

//             const res = await AxiosInstance.get(url)
//             const updatedPassengers = normalizePassengers(res)
//             setPassengers(updatedPassengers)

//             if (typeof window.dispatchEvent === 'function') {
//                 window.dispatchEvent(new CustomEvent('passengerUpdated', { detail: { inventoryDateId, passengers: updatedPassengers } }))
//             }
//         } catch (error) {
//             alert('Failed to save passenger')
//         }
//     }

//     const saveInfant = async (passengerId) => {
//         if (!passengerId) {
//             alert('Save passenger first')
//             return
//         }

//         try {
//             await AxiosInstance.post(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passengerId}/infant`, {
//                 title: infantForm.title,
//                 firstName: infantForm.firstName,
//                 lastName: infantForm.lastName,
//                 dob: new Date(infantForm.dob),
//                 price: infantForm.price || 1750,
//             })

//             alert('Infant saved successfully')

//             setInfantPassengerId(null)
//             setInfantForm({ title: 'Mr', firstName: '', dob: '' })

//             // Refresh passengers
//             const res = await AxiosInstance.get(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers`)
//             setPassengers(normalizePassengers(res))
//         } catch (err) {
//             alert(err.response?.data?.message || 'Failed to save infant')
//         }
//     }

//     const toggleEditMode = (index) => {
//         setEditingRows((prev) => ({
//             ...prev,
//             [index]: !prev[index],
//         }))
//     }

//     const cancelEdit = (index) => {
//         // Reset the row to original data
//         const originalPassenger = passengers[index]
//         if (originalPassenger) {
//             const updated = [...rows]
//             updated[index] = { ...originalPassenger }
//             setPassengers(updated)
//         }
//         setEditingRows((prev) => ({ ...prev, [index]: false }))
//     }

//     useEffect(() => {
//         const fetchUsers = async () => {
//             try {
//                 const res = await AxiosInstance.get('/agents')
//                 setUsers(res.agents || [])
//             } catch (err) {
//                 console.error('Failed to fetch users', err)
//             }
//         }
//         fetchUsers()
//     }, [])

//     const openUserModal = (agentId) => {
//         const user = users.find((u) => u._id === agentId)
//         if (!user) return

//         setSelectedUser(user)
//         setShowUserModal(true)
//     }

//     const isInfantComplete = (infant) => {
//         return infant && infant.title && infant.firstName && infant.lastName && infant.dob && typeof infant.price === 'number'
//     }

//     const depositCalled = useRef(new Set()) // add this at the top with other hooks

//     const callDepositForPassenger = async (passenger) => {
//         if (!passenger._id || depositCalled.current.has(passenger._id)) return // prevent double call

//         try {
//             // const totalAmount = passenger.price + (passenger.infant?.price || 0)
//             const hasValidInfant = isInfantComplete(passenger.infant)

//             const totalAmount = Number(passenger.price) + (hasValidInfant ? Number(passenger.infant.price) : 0)

//             const payload = {
//                 amount: totalAmount,
//                 paymentMode: 'deposit',
//                 date: new Date().toISOString().split('T')[0],
//                 // remark: `Auto booking debit for ${passenger.firstName} ${passenger.lastName}${passenger.infant ? ' + infant' : ''}`,
//                 remark: `Auto booking debit for ${passenger.firstName} ${passenger.lastName}${hasValidInfant ? ' + infant' : ''}`,

//                 transactionDetails: {
//                     from: fromCode || undefined,
//                     to: toCode || undefined,
//                     travelDate: travelDate || undefined,
//                     seat: passenger.seat,
//                     pnr: pnr || undefined,
//                     passengerName: `${passenger.title} ${passenger.firstName} ${passenger.lastName}`,
//                     // Get values from inventory props
//                     // infant details (optional)
//                     // ...(passenger.infant
//                     //     ? {
//                     //           infantName: `${passenger.infant.title} ${passenger.infant.firstName} ${passenger.infant.lastName}`,
//                     //           infantDob: passenger.infant.dob,
//                     //       }
//                     //     : {}),
//                     ...(hasValidInfant
//                         ? {
//                               infantName: `${passenger.infant.title} ${passenger.infant.firstName} ${passenger.infant.lastName}`,
//                               infantDob: passenger.infant.dob,
//                           }
//                         : {}),
//                 },
//             }

//             await AxiosInstance.post(`/agents/deposit/${passenger.agentId}`, payload)

//             // mark passenger as deposited
//             await AxiosInstance.put(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passenger._id}`, { depositDone: true })

//             depositCalled.current.add(passenger._id) // mark as called
//             console.log(`✅ Deposit done for ${passenger.firstName}`)
//         } catch (err) {
//             console.error('❌ Deposit failed', err)
//         }
//     }

//     // const callDepositForPassenger = async (passenger) => {
//     //     if (!passenger._id || depositCalled.current.has(passenger._id)) return // prevent double call

//     //     try {
//     //         const totalAmount = passenger.price + (passenger.infant?.price || 0)

//     //         const payload = {
//     //             amount: totalAmount,
//     //             paymentMode: 'deposit',
//     //             date: new Date().toISOString().split('T')[0],
//     //             remark: `Auto booking debit for ${passenger.firstName} ${passenger.lastName}${passenger.infant ? ' + infant' : ''}`,
//     //             transactionDetails: {
//     //                 seat: passenger.seat,
//     //                 passengerName: `${passenger.title} ${passenger.firstName} ${passenger.lastName}`,
//     //                 ...(passenger.infant
//     //                     ? {
//     //                           infantName: `${passenger.infant.title} ${passenger.infant.firstName} ${passenger.infant.lastName}`,
//     //                       }
//     //                     : {}),
//     //                 ...(passenger.pnr && { pnr: passenger.pnr }),
//     //             },
//     //         }

//     //         await AxiosInstance.post(`/agents/deposit/${passenger.agentId}`, payload)

//     //         // mark passenger as deposited
//     //         await AxiosInstance.put(`/passengers/${inventoryId}/date/${inventoryDateId}/passengers/${passenger._id}`, { depositDone: true })

//     //         depositCalled.current.add(passenger._id) // mark as called
//     //         console.log(`✅ Deposit done for ${passenger.firstName}`)
//     //     } catch (err) {
//     //         console.error('❌ Deposit failed', err)
//     //     }
//     // }

//     if (loading) return <div className="p-4 text-sm text-gray-500 italic">Loading passengers...</div>

//     return (
//         <div className="overflow-x-auto p-4">
//             {/* NEW: Bulk Actions Toolbar */}
//             <div className="mb-4 flex items-center justify-between rounded-lg border bg-blue-50 p-3">
//                 <div className="flex items-center gap-4">
//                     <div className="flex items-center gap-2">
//                         <input
//                             type="checkbox"
//                             id="select-all-passengers"
//                             checked={isAllSelected()}
//                             onChange={handleSelectAll}
//                             className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                         />
//                         <label htmlFor="select-all-passengers" className="text-sm font-medium text-gray-700">
//                             Select All ({selectedPassengerIds.size} selected)
//                         </label>
//                     </div>

//                     {hasSelectedPassengers && (
//                         <div className="flex items-center gap-2">
//                             <button onClick={() => setShowBulkPriceModal(true)} className="rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700">
//                                 Update Price ({selectedPassengerIds.size})
//                             </button>
//                             <button onClick={() => setShowBulkStatusModal(true)} className="rounded bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-700">
//                                 Update Status ({selectedPassengerIds.size})
//                             </button>
//                             <button
//                                 onClick={() => setSelectedPassengerIds(new Set())}
//                                 className="rounded bg-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-400"
//                             >
//                                 Clear Selection
//                             </button>
//                         </div>
//                     )}
//                 </div>

//                 <div className="text-sm text-gray-600">Total: {rows.filter((p) => p._id).length} saved passengers</div>
//             </div>

//             <Table>
//                 <TableHeader>
//                     <TableRow className="pointer-events-none bg-yellow-200">
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Select</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">#</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Type</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Title</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">First Name</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Last Name</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Price</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">A/C</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Status</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Email</TableHead>
//                         <TableHead className="w-10 border-t border-r border-b border-gray-400 px-4 py-3 text-center font-semibold">Ref ID</TableHead>
//                         <TableHead className="w-10 border-t border-b border-gray-400 px-4 py-3 font-semibold">Action</TableHead>
//                     </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                     {rows.map((p, index) => {
//                         const isEditing = editingRows[index]
//                         const isSelected = p._id ? selectedPassengerIds.has(p._id) : false
//                         const agentDisplay =
//                             p.agentName ||
//                             (() => {
//                                 const agent = users.find((u) => u._id === p.agentId)
//                                 return agent ? `${agent.agentCode}` : ''
//                             })()

//                         // Check if passenger details are filled
//                         const hasFilledDetails = p.firstName && p.lastName && p.price !== undefined && p.refId

//                         return (
//                             <React.Fragment key={p._id || index}>
//                                 <TableRow key={p._id || `new-${index}`} className={`${hasFilledDetails ? 'bg-yellow-100' : 'bg-white'} ${isEditing ? 'bg-blue-50' : ''}`}>
//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {p._id && (
//                                             <input
//                                                 type="checkbox"
//                                                 checked={isSelected}
//                                                 onChange={(e) => handleSelectPassenger(p._id, e.target.checked)}
//                                                 className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                                             />
//                                         )}
//                                     </TableCell>
//                                     <TableCell className="border-r border-gray-300 text-center">{index + 1}</TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <select value={p.type} onChange={(e) => handleChange(index, 'type', e.target.value)} className="rounded border p-1">
//                                                 <option value="adult">Adult</option>
//                                                 <option value="child">Child</option>
//                                             </select>
//                                         ) : (
//                                             <span className="font-medium capitalize">{p.type}</span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <select value={p.title} onChange={(e) => handleChange(index, 'title', e.target.value)} className="rounded border p-1">
//                                                 <option value="Mr">Mr</option>
//                                                 <option value="Mrs">Mrs</option>
//                                                 <option value="Miss">Miss</option>
//                                                 <option value="Ms">Ms</option>
//                                             </select>
//                                         ) : (
//                                             <span>{p.title}</span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <input
//                                                 type="text"
//                                                 value={p.firstName}
//                                                 onChange={(e) => handleChange(index, 'firstName', e.target.value)}
//                                                 className="w-full rounded border p-1"
//                                             />
//                                         ) : (
//                                             <span>{p.firstName}</span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <input
//                                                 type="text"
//                                                 value={p.lastName}
//                                                 onChange={(e) => handleChange(index, 'lastName', e.target.value)}
//                                                 className="w-full rounded border p-1"
//                                             />
//                                         ) : (
//                                             <span>{p.lastName}</span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <input
//                                                 type="number"
//                                                 value={p.price}
//                                                 onChange={(e) => handleChange(index, 'price', e.target.value)}
//                                                 className="w-full rounded border p-1"
//                                             />
//                                         ) : (
//                                             <span>₹{p.price}</span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <div className="flex flex-col gap-1">
//                                                 <input
//                                                     type="text"
//                                                     value={
//                                                         p.agentName
//                                                             ? p.agentName
//                                                             : (() => {
//                                                                   const agent = users.find((u) => u._id === p.agentId)
//                                                                   return agent ? `${agent.agentName} (${agent.companyEmail})` : ''
//                                                               })()
//                                                     }
//                                                     onChange={(e) => {
//                                                         const input = e.target.value
//                                                         handleChange(index, 'agentName', input)
//                                                         const match = users.find((u) => `${u.agentName} (${u.companyEmail})`.toLowerCase() === input.toLowerCase())
//                                                         handleChange(index, 'agentId', match?._id || '')
//                                                     }}
//                                                     list={`agent-list-${index}`}
//                                                     className="w-full rounded border p-1"
//                                                     placeholder="Type agent name..."
//                                                 />
//                                                 <datalist id={`agent-list-${index}`}>
//                                                     {users.map((u) => (
//                                                         <option key={u._id} value={`${u.agentName} (${u.companyEmail})`} />
//                                                     ))}
//                                                 </datalist>
//                                             </div>
//                                         ) : (
//                                             <span
//                                                 onClick={() => openUserModal(p.agentId)}
//                                                 className="text-black-700 inline-flex cursor-pointer items-center gap-1 text-sm font-medium transition-colors hover:text-blue-900 hover:underline"
//                                                 title="View user details"
//                                             >
//                                                 {agentDisplay || '—'}
//                                             </span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <select
//                                                 value={p.status}
//                                                 onChange={(e) => handleChange(index, 'status', e.target.value)}
//                                                 className={`rounded border p-1 text-xs font-medium ${
//                                                     p.status === 'confirmed'
//                                                         ? 'text-green-600'
//                                                         : p.status === 'cancelled' || p.status === 'refunded'
//                                                           ? 'text-red-600'
//                                                           : 'text-slate-600'
//                                                 }`}
//                                             >
//                                                 <option value="backend">Backend</option>
//                                                 <option value="confirmed">Confirmed</option>
//                                                 <option value="hold">Hold</option>
//                                                 <option value="irop">Irop</option>
//                                                 <option value="cancelled">Cancelled</option>
//                                                 <option value="refunded">Refunded</option>
//                                                 <option value="released">Released</option>
//                                                 <option value="ts">TS</option>
//                                                 <option value="tj">TJ</option>
//                                                 <option value="tbo">TBO</option>
//                                                 <option value="f2f">F2F</option>
//                                                 <option value="other">Other</option>
//                                             </select>
//                                         ) : (
//                                             <span
//                                                 className={`text-xs font-medium capitalize ${
//                                                     p.status === 'confirmed'
//                                                         ? 'text-green-600'
//                                                         : p.status === 'cancelled' || p.status === 'refunded'
//                                                           ? 'text-red-600'
//                                                           : 'text-slate-600'
//                                                 }`}
//                                             >
//                                                 {p.status}
//                                             </span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         {isEditing ? (
//                                             <select
//                                                 value={p.emailStatus}
//                                                 onChange={(e) => handleChange(index, 'emailStatus', e.target.value)}
//                                                 className="rounded border p-1 text-xs"
//                                             >
//                                                 <option value="pending">Pending</option>
//                                                 <option value="sent">Sent</option>
//                                             </select>
//                                         ) : (
//                                             <span className={`text-xs capitalize ${p.emailStatus === 'sent' ? 'text-green-600' : 'text-orange-600'}`}>{p.emailStatus}</span>
//                                         )}
//                                     </TableCell>

//                                     <TableCell className="border-r border-gray-300 text-center">
//                                         <input type="text" value={p.refId} readOnly className="w-20 rounded border bg-gray-200 p-1 font-mono text-xs font-bold" />
//                                     </TableCell>

//                                     <TableCell>
//                                         <div className="flex items-center gap-1">
//                                             {isEditing ? (
//                                                 <>
//                                                     {/* Save Button */}
//                                                     <button
//                                                         type="button"
//                                                         onClick={() => handleUpdatePassenger(index)}
//                                                         className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700"
//                                                     >
//                                                         {p._id ? 'Update' : 'Save'}
//                                                     </button>

//                                                     {/* Cancel Button */}
//                                                     <button
//                                                         type="button"
//                                                         onClick={() => cancelEdit(index)}
//                                                         className="rounded bg-gray-600 px-2 py-1 text-xs text-white hover:bg-gray-700"
//                                                     >
//                                                         Cancel
//                                                     </button>
//                                                 </>
//                                             ) : (
//                                                 <>
//                                                     {/* Edit Button */}
//                                                     <button
//                                                         type="button"
//                                                         onClick={() => toggleEditMode(index)}
//                                                         className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
//                                                     >
//                                                         Edit
//                                                     </button>

//                                                     <button
//                                                         type="button"
//                                                         onClick={() => {
//                                                             if (!p._id) {
//                                                                 alert('Save passenger first')
//                                                                 return
//                                                             }
//                                                             setInfantPassengerId(p._id)
//                                                             setInfantForm({
//                                                                 title: p.infant?.title || 'Mr',
//                                                                 firstName: p.infant?.firstName || '',
//                                                                 lastName: p.infant?.lastName || '',
//                                                                 dob: p.infant?.dob ? p.infant.dob.split('T')[0] : '',
//                                                                 price: p.infant?.price || 1750,
//                                                             })
//                                                         }}
//                                                         className={`rounded px-2 py-1 text-xs text-white ${
//                                                             p._id
//                                                                 ? p.infant?.firstName && p.infant?.dob && p.infant?.title
//                                                                     ? 'bg-pink-600 hover:bg-pink-700'
//                                                                     : 'bg-blue-600 hover:bg-blue-700'
//                                                                 : 'cursor-not-allowed bg-gray-400'
//                                                         }`}
//                                                         disabled={!p._id}
//                                                     >
//                                                         {p._id && p.infant?.firstName && p.infant?.dob && p.infant?.title ? 'Edit Infant' : 'Add Infant'}
//                                                     </button>

//                                                     {/* E-Ticket and Invoice buttons */}
//                                                     {(() => {
//                                                         const isFilled = p.firstName && p.lastName && p.price !== undefined && p.refId && p._id
//                                                         return (
//                                                             <>
//                                                                 <button
//                                                                     onClick={() => isFilled && openETicket(p)}
//                                                                     className={`rounded px-2 py-1 text-xs text-white ${
//                                                                         isFilled ? 'bg-green-600 hover:bg-green-700' : 'cursor-not-allowed bg-gray-400'
//                                                                     }`}
//                                                                     disabled={!isFilled}
//                                                                 >
//                                                                     E-Ticket
//                                                                 </button>

//                                                                 <button
//                                                                     onClick={() => isFilled && openInvoice(p)}
//                                                                     className={`rounded px-2 py-1 text-xs text-white ${
//                                                                         isFilled ? 'bg-purple-600 hover:bg-purple-700' : 'cursor-not-allowed bg-gray-400'
//                                                                     }`}
//                                                                     disabled={!isFilled}
//                                                                 >
//                                                                     Invoice
//                                                                 </button>
//                                                             </>
//                                                         )
//                                                     })()}
//                                                 </>
//                                             )}
//                                         </div>
//                                     </TableCell>
//                                 </TableRow>
//                                 {/* Infant rows remain unchanged */}
//                                 {p.infant?.title && p.infant?.firstName && p.infant?.dob && infantPassengerId !== p._id && (
//                                     <TableRow className="bg-pink-50">
//                                         <TableCell colSpan={12}>
//                                             <div className="flex items-center gap-6 px-4 py-0 text-sm">
//                                                 <span className="font-semibold text-pink-700">Infant</span>
//                                                 <span>
//                                                     <b>Title:</b> {p.infant.title}
//                                                 </span>
//                                                 <span>
//                                                     <b>Name:</b> {p.infant.firstName} {p.infant.lastName}
//                                                 </span>

//                                                 <span>
//                                                     <b>Price:</b> ₹{p.infant.price}
//                                                 </span>

//                                                 <span>
//                                                     <b>DOB:</b> {new Date(p.infant.dob).toLocaleDateString()}
//                                                 </span>
//                                             </div>
//                                         </TableCell>
//                                     </TableRow>
//                                 )}
//                                 {infantPassengerId === p._id && (
//                                     <TableRow className="bg-pink-100">
//                                         <TableCell colSpan={12}>
//                                             <div className="flex items-center gap-3 p-3">
//                                                 <select
//                                                     value={infantForm.title}
//                                                     onChange={(e) => setInfantForm({ ...infantForm, title: e.target.value })}
//                                                     className="rounded border p-1"
//                                                 >
//                                                     <option value="Mr">Mr</option>
//                                                     <option value="Ms">Ms</option>
//                                                 </select>

//                                                 <input
//                                                     type="text"
//                                                     placeholder="Infant First Name"
//                                                     value={infantForm.firstName}
//                                                     onChange={(e) => setInfantForm({ ...infantForm, firstName: e.target.value })}
//                                                     className="rounded border p-1"
//                                                 />

//                                                 <input
//                                                     type="text"
//                                                     placeholder="Infant Last Name"
//                                                     value={infantForm.lastName}
//                                                     onChange={(e) => setInfantForm({ ...infantForm, lastName: e.target.value })}
//                                                     className="rounded border p-1"
//                                                 />
//                                                 <input
//                                                     type="number"
//                                                     placeholder="Price"
//                                                     value={infantForm.price}
//                                                     onChange={(e) =>
//                                                         setInfantForm({
//                                                             ...infantForm,
//                                                             price: e.target.value === '' ? 1750 : Number(e.target.value),
//                                                         })
//                                                     }
//                                                     className="w-24 rounded border p-1"
//                                                 />

//                                                 <input
//                                                     type="date"
//                                                     value={infantForm.dob}
//                                                     onChange={(e) => setInfantForm({ ...infantForm, dob: e.target.value })}
//                                                     className="rounded border p-1"
//                                                 />

//                                                 <button onClick={() => saveInfant(p._id)} className="rounded bg-green-600 px-3 py-1 text-xs text-white">
//                                                     Save Infant
//                                                 </button>

//                                                 <button onClick={() => setInfantPassengerId(null)} className="rounded bg-gray-500 px-3 py-1 text-xs text-white">
//                                                     Cancel
//                                                 </button>
//                                             </div>
//                                         </TableCell>
//                                     </TableRow>
//                                 )}
//                             </React.Fragment>
//                         )
//                     })}
//                 </TableBody>
//             </Table>

//             {/* Bulk Price Update Modal */}
//             {showBulkPriceModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//                     <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
//                         <div className="border-b px-4 py-3">
//                             <h3 className="font-semibold text-gray-700">Update Price for Selected Passengers</h3>
//                         </div>
//                         <div className="p-4">
//                             <p className="mb-4 text-sm text-gray-600">
//                                 Update price for <span className="font-semibold">{selectedPassengerIds.size}</span> selected passenger(s)
//                             </p>
//                             <div className="mb-4">
//                                 <label className="mb-1 block text-sm font-medium text-gray-700">New Price (₹)</label>
//                                 <input
//                                     type="number"
//                                     value={bulkPrice}
//                                     onChange={(e) => setBulkPrice(Number(e.target.value))}
//                                     className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                                     placeholder="Enter new price"
//                                 />
//                             </div>
//                         </div>
//                         <div className="flex justify-end gap-2 border-t px-4 py-3">
//                             <button onClick={() => setShowBulkPriceModal(false)} className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
//                                 Cancel
//                             </button>
//                             <button
//                                 onClick={handleBulkPriceUpdate}
//                                 disabled={bulkActionLoading}
//                                 className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
//                             >
//                                 {bulkActionLoading ? 'Updating...' : 'Update Price'}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* Bulk Status Update Modal */}
//             {showBulkStatusModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//                     <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
//                         <div className="border-b px-4 py-3">
//                             <h3 className="font-semibold text-gray-700">Update Status for Selected Passengers</h3>
//                         </div>
//                         <div className="p-4">
//                             <p className="mb-4 text-sm text-gray-600">
//                                 Update status for <span className="font-semibold">{selectedPassengerIds.size}</span> selected passenger(s)
//                             </p>
//                             <div className="mb-4">
//                                 <label className="mb-1 block text-sm font-medium text-gray-700">New Status</label>
//                                 <select
//                                     value={bulkStatus}
//                                     onChange={(e) => setBulkStatus(e.target.value)}
//                                     className="w-full rounded border px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
//                                 >
//                                     <option value="backend">Backend</option>
//                                     <option value="confirmed">Confirmed</option>
//                                     <option value="hold">Hold</option>
//                                     <option value="irop">Irop</option>
//                                     <option value="cancelled">Cancelled</option>
//                                     <option value="refunded">Refunded</option>
//                                     <option value="released">Released</option>
//                                     <option value="ts">TS</option>
//                                     <option value="tj">TJ</option>
//                                     <option value="tbo">TBO</option>
//                                     <option value="f2f">F2F</option>
//                                     <option value="other">Other</option>
//                                 </select>
//                             </div>
//                         </div>
//                         <div className="flex justify-end gap-2 border-t px-4 py-3">
//                             <button onClick={() => setShowBulkStatusModal(false)} className="rounded border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
//                                 Cancel
//                             </button>
//                             <button
//                                 onClick={handleBulkStatusUpdate}
//                                 disabled={bulkActionLoading}
//                                 className="rounded bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
//                             >
//                                 {bulkActionLoading ? 'Updating...' : 'Update Status'}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* User Details Modal (unchanged) */}
//             {showUserModal && selectedUser && (
//                 <div className="fixed inset-0 z-50 bg-black/40">
//                     <div className="flex justify-center pt-16">
//                         <div className="w-full max-w-md rounded bg-white shadow-lg">
//                             <div className="border-b px-4 py-3">
//                                 <h3 className="text-center text-sm font-semibold text-gray-700">User Details</h3>
//                             </div>
//                             <div className="px-4 py-3">
//                                 <table className="w-full border-collapse text-sm">
//                                     <tbody>
//                                         <tr className="border-b">
//                                             <td className="w-1/2 bg-gray-50 px-2 py-2 font-medium text-gray-600">Agency/Customer name</td>
//                                             <td className="px-2 py-2 text-gray-800">{selectedUser.agentName || '—'}</td>
//                                         </tr>
//                                         <tr className="border-b">
//                                             <td className="bg-gray-50 px-2 py-2 font-medium text-gray-600">Contact Email</td>
//                                             <td className="px-2 py-2 text-gray-800">{selectedUser.companyEmail || '—'}</td>
//                                         </tr>
//                                         <tr>
//                                             <td className="bg-gray-50 px-2 py-2 font-medium text-gray-600">Contact Mobile</td>
//                                             <td className="px-2 py-2 text-gray-800">{selectedUser.companyMobile || '—'}</td>
//                                         </tr>
//                                     </tbody>
//                                 </table>
//                             </div>
//                             <div className="flex justify-end border-t px-4 py-3">
//                                 <button
//                                     onClick={() => {
//                                         setShowUserModal(false)
//                                         setSelectedUser(null)
//                                     }}
//                                     className="rounded bg-red-500 px-5 py-1.5 text-xs font-medium text-white hover:bg-red-600"
//                                 >
//                                     OK
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </div>
//     )
// }
