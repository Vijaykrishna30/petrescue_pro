import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { 
  FaUsers, 
  FaPaw, 
  FaHeart, 
  FaCheckCircle, 
  FaChartLine,
  FaBars,
  FaTimes,
  FaHome,
  FaBell,
  FaClipboardList,
  FaCog,
  FaEye,
  FaCheck,
  FaTimes as FaReject,
  FaEdit
} from 'react-icons/fa'
import { 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts'

import { useAuth } from '../context/auth'
import { apiHelpers, handleApiError } from '../lib/api'
import { formatDate } from '../utils/helpers'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import Loading from '../components/Loading'
import { cn } from '../utils/cn'

interface DashboardStats {
  total_pets: number
  total_users: number
  total_stories: number
  lost_count: number
  found_count: number
  adopt_count: number
  resolved_cases: number
  monthly_data: Array<{
    month: string
    lost: number
    found: number
    adopted: number
    total: number
  }>
  status_distribution: {
    lost: number
    found: number
    adopt: number
  }
}

interface Pet {
  id: number
  name: string
  pet_type: string
  breed: string
  pet_status: string
  location: string
  created_on: string
  owner: {
    username: string
    email: string
  }
}

interface Notification {
  id: number
  message: string
  is_read: boolean
  created_on: string
  pet: {
    name: string
    id: number
  }
}

interface User {
  id: number
  username: string
  email: string
  role: string
  is_active: boolean
  date_joined: string
  last_login: string | null
  first_name: string
  last_name: string
}

interface Report {
  id: number
  title: string
  type: string
  created_on: string
  status: string
  data: any
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [pets, setPets] = useState<Pet[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [statusModal, setStatusModal] = useState<{
    isOpen: boolean
    pet: Pet | null
  }>({ isOpen: false, pet: null })

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [statsRes, petsRes, notificationsRes] = await Promise.all([
        apiHelpers.getAdminDashboard(),
        apiHelpers.getPets(),
        apiHelpers.getAdminNotifications()
      ])
      
      setStats(statsRes.data)
      setPets(petsRes.data)
      setNotifications(notificationsRes.data)
      
      // Fetch users and reports separately to avoid blocking main dashboard
      try {
        const [usersRes, reportsRes] = await Promise.all([
          apiHelpers.getAdminUsers(),
          apiHelpers.getAdminReports()
        ])
        setUsers(usersRes.data)
        setReports(reportsRes.data)
      } catch (error) {
        // Don't block main dashboard if users/reports fail
        console.warn('Failed to fetch users/reports:', error)
      }
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const updatePetStatus = async (petId: number, status: string) => {
    try {
      await apiHelpers.updateReportStatus(petId, status)
      
      // Update local state
      setPets(prev => prev.map(pet => 
        pet.id === petId ? { ...pet, pet_status: status } : pet
      ))
      
      toast.success(`Pet status updated to ${status}`)
      setStatusModal({ isOpen: false, pet: null })
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    }
  }

  const markAllNotificationsRead = async () => {
    try {
      await apiHelpers.clearAllNotifications()
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
      toast.success('All notifications marked as read')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    }
  }

  const toggleUserStatus = async (userId: number, isActive: boolean) => {
    try {
      await apiHelpers.updateUserStatus(userId, isActive)
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, is_active: isActive } : user
      ))
      toast.success(`User ${isActive ? 'activated' : 'deactivated'} successfully`)
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    }
  }

  const generateReport = () => {
    toast.success('Report generation started! This feature will be enhanced in future updates.')
  }

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FaHome },
    { id: 'pets', label: 'Manage Pets', icon: FaPaw },
    { id: 'users', label: 'Users', icon: FaUsers },
    { id: 'notifications', label: 'Notifications', icon: FaBell },
    { id: 'reports', label: 'Reports', icon: FaClipboardList },
  ]

  const COLORS = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b']

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            You don't have permission to access the admin dashboard.
          </p>
        </Card>
      </div>
    )
  }

  if (loading) {
    return <Loading message="Loading admin dashboard..." />
  }

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Pets', value: stats?.total_pets || 0, icon: FaPaw, color: 'blue' },
          { title: 'Total Users', value: stats?.total_users || 0, icon: FaUsers, color: 'green' },
          { title: 'Community Stories', value: stats?.total_stories || 0, icon: FaHeart, color: 'purple' },
          { title: 'Resolved Cases', value: stats?.resolved_cases || 0, icon: FaCheckCircle, color: 'teal' },
        ].map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {stat.title}
                    </p>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className={`text-2xl font-bold text-${stat.color}-500`}
                    >
                      {stat.value}
                    </motion.p>
                  </div>
                  <div className={`p-3 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-lg`}>
                    <Icon className={`w-6 h-6 text-${stat.color}-500`} />
                  </div>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Status Distribution Pie Chart */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Pet Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Lost', value: stats?.status_distribution.lost || 0 },
                  { name: 'Found', value: stats?.status_distribution.found || 0 },
                  { name: 'Adoption', value: stats?.status_distribution.adopt || 0 },
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {stats?.status_distribution && Object.entries(stats.status_distribution).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Monthly Trends */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Monthly Pet Reports
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats?.monthly_data || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="lost" fill="#ef4444" name="Lost" />
              <Bar dataKey="found" fill="#10b981" name="Found" />
              <Bar dataKey="adopted" fill="#3b82f6" name="Adopted" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )

  const renderPets = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Pet Management
        </h2>
        <div className="text-sm text-gray-500">
          Total: {pets.length} pets
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {pets.map((pet) => (
          <Card key={pet.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      {pet.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {pet.pet_type} • {pet.breed} • {pet.location}
                    </p>
                    <p className="text-xs text-gray-500">
                      Owner: {pet.owner.username} • {formatDate(pet.created_on)}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={cn(
                  'px-2 py-1 text-xs font-medium rounded-full',
                  pet.pet_status === 'lost' && 'bg-red-100 text-red-800',
                  pet.pet_status === 'found' && 'bg-green-100 text-green-800',
                  pet.pet_status === 'adopt' && 'bg-blue-100 text-blue-800'
                )}>
                  {pet.pet_status.toUpperCase()}
                </span>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStatusModal({ isOpen: true, pet })}
                  leftIcon={<FaEdit />}
                >
                  Update
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderNotifications = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Notifications
        </h2>
        <Button
          variant="outline"
          onClick={markAllNotificationsRead}
          disabled={notifications.every(n => n.is_read)}
        >
          Mark All as Read
        </Button>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <Card key={notification.id} className={cn(
            'p-4',
            !notification.is_read && 'border-l-4 border-primary-500'
          )}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-900 dark:text-gray-100">
                  {notification.message}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Pet: {notification.pet.name} • {formatDate(notification.created_on)}
                </p>
              </div>
              {!notification.is_read && (
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderUsers = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          User Management
        </h2>
        <div className="text-sm text-gray-500">
          Total: {users.length} users
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {users.map((user) => (
          <Card key={user.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium">
                      {user.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      {user.first_name && user.last_name 
                        ? `${user.first_name} ${user.last_name}` 
                        : user.username}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {user.email} • @{user.username}
                    </p>
                    <p className="text-xs text-gray-500">
                      Joined: {formatDate(user.date_joined)} • 
                      Last login: {user.last_login ? formatDate(user.last_login) : 'Never'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={cn(
                  'px-2 py-1 text-xs font-medium rounded-full',
                  user.role === 'admin' && 'bg-purple-100 text-purple-800',
                  user.role === 'user' && 'bg-blue-100 text-blue-800'
                )}>
                  {user.role.toUpperCase()}
                </span>
                
                <span className={cn(
                  'px-2 py-1 text-xs font-medium rounded-full',
                  user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                )}>
                  {user.is_active ? 'ACTIVE' : 'INACTIVE'}
                </span>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleUserStatus(user.id, !user.is_active)}
                >
                  {user.is_active ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderReports = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          System Reports
        </h2>
        <Button
          variant="primary"
          onClick={() => generateReport()}
        >
          Generate New Report
        </Button>
      </div>

      {/* Report Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Pet Activity Report
          </h3>
          <p className="text-2xl font-bold text-blue-600">{stats?.total_pets || 0}</p>
          <p className="text-sm text-gray-500">Total pets in system</p>
        </Card>
        
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
            User Engagement
          </h3>
          <p className="text-2xl font-bold text-green-600">{users.filter(u => u.is_active).length}</p>
          <p className="text-sm text-gray-500">Active users</p>
        </Card>
        
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Success Rate
          </h3>
          <p className="text-2xl font-bold text-purple-600">
            {stats?.total_pets ? Math.round((stats.resolved_cases / stats.total_pets) * 100) : 0}%
          </p>
          <p className="text-sm text-gray-500">Resolution rate</p>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Recent System Reports
        </h3>
        
        <div className="space-y-4">
          {[
            { title: 'Monthly Pet Statistics', date: new Date().toISOString(), type: 'Statistics' },
            { title: 'User Activity Summary', date: new Date(Date.now() - 86400000).toISOString(), type: 'Activity' },
            { title: 'Success Rate Analysis', date: new Date(Date.now() - 172800000).toISOString(), type: 'Analysis' }
          ].map((report, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">{report.title}</h4>
                <p className="text-sm text-gray-500">
                  {report.type} • Generated {formatDate(report.date)}
                </p>
              </div>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline">
                  View
                </Button>
                <Button size="sm" variant="outline">
                  Download
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard()
      case 'pets':
        return renderPets()
      case 'notifications':
        return renderNotifications()
      case 'users':
        return renderUsers()
      case 'reports':
        return renderReports()
      default:
        return renderDashboard()
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <div className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-teal-600 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex items-center justify-between h-16 px-6 bg-teal-700">
          <h1 className="text-white font-bold text-lg">Admin Panel</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white hover:text-gray-200"
          >
            <FaTimes className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="mt-8">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
                className={cn(
                  'w-full flex items-center px-6 py-3 text-left transition-colors duration-200',
                  activeTab === item.id
                    ? 'bg-teal-700 text-white border-r-4 border-white'
                    : 'text-teal-100 hover:bg-teal-700 hover:text-white'
                )}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Top Bar */}
        <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <FaBars className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Welcome back, {user?.username}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {renderContent()}
        </div>
      </div>

      {/* Status Update Modal */}
      <Modal
        isOpen={statusModal.isOpen}
        onClose={() => setStatusModal({ isOpen: false, pet: null })}
        title="Update Pet Status"
      >
        {statusModal.pet && (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {statusModal.pet.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Current status: {statusModal.pet.pet_status}
              </p>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {['lost', 'found', 'adopt'].map((status) => (
                <Button
                  key={status}
                  variant={statusModal.pet?.pet_status === status ? 'primary' : 'outline'}
                  onClick={() => updatePetStatus(statusModal.pet!.id, status)}
                  className="capitalize"
                >
                  {status}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}

export default AdminDashboard