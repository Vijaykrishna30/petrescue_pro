import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { FaPaw, FaPlus, FaEdit, FaEye, FaMapMarkerAlt } from 'react-icons/fa'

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
  pet_type: string
  breed: string
  age?: number
  color: string
  location: string
  pet_status: string
  image?: string
  created_on: string
}

const MyPets: React.FC = () => {
  const { user } = useAuth()
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    
    const fetchPets = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await apiHelpers.getMyPets()
        setPets(response.data)
      } catch (err) {
        console.error('[MyPets] fetch failed', err)
        const errorMessage = handleApiError(err)
        setError(errorMessage)
        toast.error(errorMessage)
        setPets([])
      } finally {
        setLoading(false)
      }
    }

    fetchPets()
  }, [user])

  if (loading) {
    return <Loading message="Loading your pets..." />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                <FaPaw className="inline-block w-8 h-8 text-primary-500 mr-3" />
                My Pets
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Manage and view all your registered pets
              </p>
            </div>
            
            <Button
              variant="primary"
              leftIcon={<FaPlus />}
              onClick={() => window.location.href = '/pets/create'}
            >
              Add Pet
            </Button>
          </motion.div>
        </div>

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <FaPaw className="w-5 h-5 text-error-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-error-800 dark:text-error-200">
                    Error loading pets
                  </h3>
                  <p className="text-sm text-error-700 dark:text-error-300 mt-1">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Pets Grid */}
        {pets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Card className="max-w-md mx-auto text-center">
              <FaPaw className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                No pets yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                You haven't registered any pets yet. Click "Add Pet" to get started and help pets find their way home.
              </p>
              <Button
                variant="primary"
                leftIcon={<FaPlus />}
                onClick={() => window.location.href = '/pets/create'}
              >
                Add Your First Pet
              </Button>
            </Card>
          </motion.div>
        ) : (
          <>
            {/* Stats */}
            <div className="mb-6">
              <p className="text-gray-600 dark:text-gray-400">
                You have <span className="font-semibold text-primary-600">{pets.length}</span> registered pets
              </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {pets.map((pet, index) => (
                <motion.div
                  key={pet.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card hover className="overflow-hidden">
                    {/* Pet Image */}
                    <div className="relative h-48 bg-gray-200 dark:bg-gray-700">
                      {pet.image ? (
                        <img
                          src={getImageUrl(pet.image)}
                          alt={pet.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FaPaw className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      <div className="absolute top-3 left-3">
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
                      <div className="mb-3">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                          {pet.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {pet.pet_type} • {pet.breed}
                          {pet.age && ` • ${pet.age} years old`}
                        </p>
                      </div>

                      {pet.color && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <strong>Color:</strong> {pet.color}
                        </p>
                      )}

                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <FaMapMarkerAlt className="w-3 h-3 mr-1" />
                        <span className="truncate">{pet.location}</span>
                      </div>

                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                        Registered {formatDate(pet.created_on)}
                      </div>

                      {/* Actions */}
                      <div className="flex space-x-2">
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
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default MyPets
