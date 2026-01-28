// src/App.jsx
import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'

import { AuthProvider } from './context/authContext'
import AccountStatement from './pages/AgentManagement/actions/AccountStatement'
// import CreditLimitLog from './pages/AgentManagement/actions/CreditLimitLog'
import DeductAmount from './pages/AgentManagement/actions/DeductAmount'
import DepositAmount from './pages/AgentManagement/actions/DepositAmount'
import AgentStatement from './pages/AgentManagement/actions/PdfAccountStatement'
// import UpdateCreditLimit from './pages/AgentManagement/actions/UpdateCreditLimit'
import AddAgent from './pages/AgentManagement/AddAgent'
import AgentDetails from './pages/AgentManagement/AgentDetails'
import AgentList from './pages/AgentManagement/AgentList'
import InvoicesPage from './pages/AgentManagement/InvoiceAgent'
import PaymentReceiptsPage from './pages/AgentManagement/PaymentAgent'
import Dashboard from './pages/Dashboard'
import EmailSettings from './pages/email/emailSetting'
import ETicket from './pages/ETicket'
import AddAirlineList from './pages/FareManagement/AddAirlineList'
import AddAirport from './pages/FareManagement/AddAirport'
import AddSegmentList from './pages/FareManagement/AddSegmentList'
import AirlineList from './pages/FareManagement/AirlineList'
import Airports from './pages/FareManagement/Airports'
import EditAirline from './pages/FareManagement/EditAirlineList'
import EditAirport from './pages/FareManagement/EditAirport'
import EditSegmentList from './pages/FareManagement/EditSegmentList'
import SegmentList from './pages/FareManagement/SegmentList'
import Invoice from './pages/invoice'
import Login from './pages/Login'
import LogDetails from './pages/logs/logById'
import LogView from './pages/logs/logLists'
import Overview from './pages/Overview'
import AddInventory from './pages/SeriesManagement/AddInventory'
import AddSeriesSegment from './pages/SeriesManagement/AddSeriesSegment'
import CompletedFareList from './pages/SeriesManagement/CompletedFareList'
import EditInventory from './pages/SeriesManagement/EditInventory'
import EditSeriesSegment from './pages/SeriesManagement/EditSeriesSegment'
import InventoryList from './pages/SeriesManagement/InventoryList'
import SeriesSegmentList from './pages/SeriesManagement/SeriesSegmentList'
import UpcomingFareList from './pages/SeriesManagement/UpcomingFareList'
import AddStaffForm from './pages/StaffManagement/AddNewStaff'
import AllStaffs from './pages/StaffManagement/AllStaffs'
import EditStaff from './pages/StaffManagement/EditStaff'
import AdminRoutes from './ProtectedRoutes/AdminRoutes'
import ProtectedRoute from './ProtectedRoutes/ProtectedRoutes'
import PublicRoute from './ProtectedRoutes/PublicRoutes'

export default function App() {
    return (
        <AuthProvider>
            <Toaster position="top-center" />
            <Routes>
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                {/* STANDALONE ROUTES (Opened outside of Overview Layout) */}
                <Route
                    path="/invoice"
                    element={
                        <ProtectedRoute>
                            <Invoice />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/e-ticket"
                    element={
                        <ProtectedRoute>
                            <ETicket />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/pdf-list/account-statement/:agentId"
                    element={
                        <ProtectedRoute>
                            <AgentStatement />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Overview />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route
                        path="dashboard"
                        element={
                            <AdminRoutes>
                                <Dashboard />
                            </AdminRoutes>
                        }
                    />
                    <Route path="airline-list" element={<AirlineList />} />
                    <Route path="segment-list" element={<SegmentList />} />
                    <Route path="edit-segment/:id" element={<EditSegmentList />} />
                    <Route path="edit-airline/:id" element={<EditAirline />} />
                    <Route path="add-airline" element={<AddAirlineList />} />
                    <Route path="add-airport" element={<AddAirport />} />
                    <Route path="airports" element={<Airports />} />
                    <Route path="edit-airport/:id" element={<EditAirport />} />
                    <Route path="edit-series/:id" element={<EditSeriesSegment />} />
                    <Route path="add-segment" element={<AddSegmentList />} />
                    <Route path="logs" element={<LogView />} />
                    <Route path="logs/:logId" element={<LogDetails />} />
                    {/* NEW ROUTES */}
                    <Route path="series-segment-list/edit-inventory/:inventoryId" element={<EditInventory />} />
                    <Route path="series-segment-list" element={<SeriesSegmentList />} />
                    <Route path="series-segment-list/add-inventory/:id" element={<AddInventory />} />
                    <Route path="series-segment-list/inventory-list/:id" element={<InventoryList />} />
                    <Route path="add-series-segment-list" element={<AddSeriesSegment />} />
                    <Route path="upcoming-fare-list" element={<UpcomingFareList />} />
                    <Route path="completed-fare-list" element={<CompletedFareList />} />
                    <Route path="email-setting" element={<EmailSettings />} />
                    {/* <Route path="agent/invoice" element={<InvoicesPage />} />
                    <Route path="agent/reciept" element={<PaymentReceiptsPage />} /> */}
                    {/* // In your router configuration: */}
                    <Route path="/agent/invoice/:agentId" element={<InvoicesPage />} />
                    <Route path="/agent/receipt/:agentId" element={<PaymentReceiptsPage />} />
                    <Route
                        path="staff-list"
                        element={
                            <AdminRoutes>
                                <AllStaffs />
                            </AdminRoutes>
                        }
                    />
                    <Route
                        path="edit-staff/:id"
                        element={
                            <AdminRoutes>
                                <EditStaff />
                            </AdminRoutes>
                        }
                    />
                    <Route
                        path="add-new-staff"
                        element={
                            <AdminRoutes>
                                <AddStaffForm />
                            </AdminRoutes>
                        }
                    />
                    <Route
                        path="agent-list"
                        element={
                            <AdminRoutes>
                                <AgentList />
                            </AdminRoutes>
                        }
                    />
                    <Route
                        path="add-new-agent"
                        element={
                            <AdminRoutes>
                                <AddAgent />
                            </AdminRoutes>
                        }
                    />
                    <Route
                        path="agent-detail/:agentId"
                        element={
                            <AdminRoutes>
                                <AgentDetails />
                            </AdminRoutes>
                        }
                    />
                    <Route
                        path="/agent-list/deposit-amount/:agentId"
                        element={
                            <AdminRoutes>
                                <DepositAmount />
                            </AdminRoutes>
                        }
                    />
                    <Route
                        path="/agent-list/deduct-amount/:agentId"
                        element={
                            <AdminRoutes>
                                <DeductAmount />
                            </AdminRoutes>
                        }
                    />
                    {/* <Route
                        path="/agent-list/update-credit-limit/:agentId"
                        element={
                            <AdminRoutes>
                                <UpdateCreditLimit />
                            </AdminRoutes>
                        }
                    /> */}
                    <Route
                        path="/agent-list/account-statement/:agentId"
                        element={
                            <AdminRoutes>
                                <AccountStatement />
                            </AdminRoutes>
                        }
                    />
                    {/* <Route
                        path="/agent-list/credit-limit-log/:agentId"
                        element={
                            <AdminRoutes>
                                <CreditLimitLog />
                            </AdminRoutes>
                        }
                    /> */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </AuthProvider>
    )
}
