import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Box, Container } from '@chakra-ui/react'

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
import Feedback from './pages/Feedback'

// Context & Components
import { AuthProvider, useAuth } from './context/auth'
import TopNav from './components/TopNav'
import Loading from './components/Loading'
import Footer from './components/Footer'

// Protects private routes (requires login)
function PrivateRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  // While auth is initializing, don't redirect — let the loading state show
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <TopNav />
      <Container maxW="container.lg" px={4}>
        <InnerRoutes />
      </Container>
      <Footer />
    </AuthProvider>
  )
}

function InnerRoutes() {
  const { loading, user } = useAuth()

  if (loading) return <Loading />

  return (
    // add top padding so content isn't hidden under the fixed TopNav
    <Box pt={{ base: '72px', md: '64px' }}>
      <Routes>
        {/* Public Routes */}
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Home />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />

      {/* Private Routes */}
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/pets" element={<PrivateRoute><MyPets /></PrivateRoute>} />
      <Route path="/pets/create" element={<PrivateRoute><PetCreate /></PrivateRoute>} />
      <Route path="/pets/:id/edit" element={<PrivateRoute><PetEdit /></PrivateRoute>} />
      <Route path="/pet-request" element={<PrivateRoute><PetRequestForm /></PrivateRoute>} />
      <Route path="/pet/:id" element={<PrivateRoute><PetDetails /></PrivateRoute>} />
      <Route path="/admin/notifications" element={<PrivateRoute><AdminNotifications /></PrivateRoute>} />
      
  {/* ✅ Feedback route is public so users can submit feedback without logging in */}
  <Route path="/feedback" element={<Feedback />} />
      </Routes>
    </Box>
  )
}
