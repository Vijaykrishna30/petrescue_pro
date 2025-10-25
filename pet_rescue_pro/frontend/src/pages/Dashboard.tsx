import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { Link } from 'react-router-dom'
import { FaPaw, FaHeart, FaHome, FaPlus, FaChartLine, FaEye, FaEdit } from 'react-icons/fa'

import { useAuth } from '../context/auth'
import { apiHelpers, handleApiError } from '../lib/api'
import { getStatusColor, formatDate, getImageUrl } from '../utils/helpers'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Loading from '../components/Loading'
import { cn } from '../utils/cn'

interface Pet {
  id: number
  name: string
  breed: string
  pet_status: string
  pet_type: string
  location: string
  image?: string
  created_on: string
}

const StatCard: React.FC<{
  title: string
  value: string | number
  icon: React.ComponentType<any>
  color: string
  helpText?: string
}> = ({ title, value, icon: Icon, color, helpText }) => {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </p>
          <p className={`text-2xl font-bold text-${color}-500`}>
            {value}
          </p>
          {helpText && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {helpText}
            </p>
          )}
        </div>
        <div className={`p-3 bg-${color}-100 dark:bg-${color}-900/20 rounded-lg`}>
          <Icon className={`w-6 h-6 text-${color}-500`} />
        </div>
      </div>
    </Card>
  )
}

const PetCard: React.FC<{ pet: Pet }> = ({ pet }) => {
  return (
    <Card hover className="overflow-hidden">
      {/* Pet Image */}
      <div className="relative h-32 bg-gray-200 dark:bg-gray-700">
        {pet.image ? (
          <img
            src={getImageUrl(pet.image)}
            alt={pet.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FaPaw className="w-8 h-8 text-gray-400" />
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-2 left-2">
          <span className={cn(
            'px-2 py-1 text-xs font-medium rounded-full border',
            getStatusColor(pet.pet_status)
          )}>
            {pet.pet_status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Pet Info */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            <FaPaw className="w-4 h-4 text-primary-500" />
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {pet.name}
            </h3>
          </div>
        </div>
        
        <div className="space-y-1 mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <strong>Type:</strong> {pet.pet_type}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <strong>Breed:</strong> {pet.breed}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <strong>Location:</strong> {pet.location || 'Not specified'}
          </p>
        </div>
        
        <div className="flex space-x-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<FaEye />}
            onClick={() => window.location.href = `/pet/${pet.id}`}
            className="flex-1"
          >
            View
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<FaEdit />}
            onClick={() => window.location.href = `/pets/${pet.id}/edit`}
            className="flex-1"
          >
            Edit
          </Button>
        </div>
      </div>
    </Card>
  )
}

const Dashboard: React.FC = () => {
  const { user } = useAuth()
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchPets = async () => {
    setLoading(true)
    setError('')
    
    try {
      const response = await apiHelpers.getMyPets()
      setPets(response.data)
    } catch (error) {
      const errorMessage = handleApiError(error)
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const createSamplePet = async () => {
    try {
      const formData = new FormData()
      formData.append('name', 'Lucky')
      formData.append('pet_type', 'Dog')
      formData.append('breed', 'Labrador')
      formData.append('pet_status', 'found')
      formData.append('location', 'Sample Location')
      formData.append('is_vaccinated', 'false')
      
      await apiHelpers.createPet(formData)
      toast.success('Sample pet created successfully!')
      fetchPets()
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    }
  }

  useEffect(() => {
    if (user) {
      fetchPets()
    }
  }, [user])

  // Calculate stats
  const stats = {
    total: pets.length,
    found: pets.filter(p => p.pet_status === 'found').length,
    lost: pets.filter(p => p.pet_status === 'lost').length,
    adopt: pets.filter(p => p.pet_status === 'adopt').length,
  }

  if (loading) {
    return <Loading message="Loading your dashboard..." />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Welcome back, {user?.username}! 👋
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Here's what's happening with your pets today.
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            <StatCard
              title="Total Pets"
              value={stats.total}
              icon={FaPaw}
              color="primary"
              helpText="All registered pets"
            />
            <StatCard
              title="Found Pets"
              value={stats.found}
              icon={FaHome}
              color="success"
              helpText="Successfully found"
            />
            <StatCard
              title="Lost Pets"
              value={stats.lost}
              icon={FaHeart}
              color="error"
              helpText="Still searching"
            />
            <StatCard
              title="For Adoption"
              value={stats.adopt}
              icon={FaChartLine}
              color="accent"
              helpText="Available for adoption"
            />
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Quick Actions
                </h2>
              </div>
              <div className="flex flex-wrap gap-4">
                <Button
                  variant="primary"
                  leftIcon={<FaPlus />}
                  onClick={() => window.location.href = '/pets/create'}
                >
                  Add New Pet
                </Button>
                <Button
                  variant="outline"
                  leftIcon={<FaHeart />}
                  onClick={() => window.location.href = '/report-pet'}
                >
                  Report Lost Pet
                </Button>
                <Button
                  variant="ghost"
                  leftIcon={<FaPaw />}
                  onClick={() => window.location.href = '/my-pets'}
                >
                  View All Pets
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Error State */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <FaHeart className="w-5 h-5 text-error-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-error-800 dark:text-error-200">
                      Error loading pets!
                    </h3>
                    <p className="text-sm text-error-700 dark:text-error-300 mt-1">
                      {error}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Pets Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                Your Pets
              </h2>
              {pets.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/my-pets'}
                >
                  View All
                </Button>
              )}
            </div>

            {pets.length === 0 ? (
              <Card className="text-center py-12">
                <div className="space-y-4">
                  <FaPaw className="w-16 h-16 text-gray-300 mx-auto" />
                  <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">
                    No pets registered yet
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                    Get started by adding your first pet or reporting a lost pet to help reunite families.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      variant="primary"
                      leftIcon={<FaPlus />}
                      onClick={createSamplePet}
                    >
                      Create Sample Pet
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => window.location.href = '/pets/create'}
                    >
                      Add Your Pet
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pets.slice(0, 6).map((pet, index) => (
                  <motion.div
                    key={pet.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <PetCard pet={pet} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
