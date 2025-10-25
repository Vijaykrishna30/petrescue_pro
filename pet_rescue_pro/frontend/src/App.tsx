import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

// Pages
import Home from './pages/Home'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MyPets from './pages/MyPets'
import PetCreate from './pages/PetCreate'
import PetEdit from './pages/PetEdit'
import PetRequestForm from './pages/PetRequestForm'
import PetDetails from './pages/PetDetails'
import AdminNotifications from './pages/AdminNotifications'
import AdminDashboard from './pages/AdminDashboard'
import AdminDashboardSimple from './pages/AdminDashboardSimple'
import Feedback from './pages/Feedback'
import Debug from './pages/Debug'

// New pages for the modern app
import ReportPet from './pages/ReportPet'
import Favourites from './pages/Favourites'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'

// Components
import { useAuth } from './context/auth'
import TopNav from './components/TopNav'
import Loading from './components/Loading'
import Footer from './components/Footer'

// Protects private routes (requires login)
function PrivateRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <TopNav />
      <main className="flex-1">
        <InnerRoutes />
      </main>
      <Footer />
    </div>
  )
}

function InnerRoutes() {
  const { loading, user, isAuthenticated } = useAuth()

  if (loading) return <Loading fullScreen />

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Home />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/feedback" element={<Feedback />} />

      {/* Private Routes */}
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      
      {/* Pet Management */}
      <Route path="/report-pet" element={<PrivateRoute><ReportPet /></PrivateRoute>} />
      <Route path="/my-pets" element={<PrivateRoute><MyPets /></PrivateRoute>} />
      <Route path="/pets/create" element={<PrivateRoute><PetCreate /></PrivateRoute>} />
      <Route path="/pets/:id/edit" element={<PrivateRoute><PetEdit /></PrivateRoute>} />
      <Route path="/pet/:id" element={<PrivateRoute><PetDetails /></PrivateRoute>} />
      
      {/* User Features */}
      <Route path="/favourites" element={<PrivateRoute><Favourites /></PrivateRoute>} />
      <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      
      {/* Legacy Routes (for backward compatibility) */}
      <Route path="/pets" element={<Navigate to="/my-pets" replace />} />
      <Route path="/pet-request" element={<Navigate to="/report-pet" replace />} />
      
      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/dashboard-simple" element={<PrivateRoute><AdminDashboardSimple /></PrivateRoute>} />
      <Route path="/admin/notifications" element={<PrivateRoute><AdminNotifications /></PrivateRoute>} />
      
      {/* Debug route for troubleshooting */}
      <Route path="/debug" element={<Debug />} />
      
      {/* 404 Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
