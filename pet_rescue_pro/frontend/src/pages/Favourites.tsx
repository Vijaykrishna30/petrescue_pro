import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { FaHeart, FaMapMarkerAlt, FaTrash, FaEye } from 'react-icons/fa'
import { Link } from 'react-router-dom'

import { apiHelpers, handleApiError } from '../lib/api'
import { getStatusColor, formatDate, getImageUrl } from '../utils/helpers'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import Loading from '../components/Loading'
import { cn } from '../utils/cn'

interface FavouritePet {
  id: number
  pet: {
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
  created_on: string
}

const Favourites: React.FC = () => {
  const [favourites, setFavourites] = useState<FavouritePet[]>([])
  const [loading, setLoading] = useState(true)
  const [removingId, setRemovingId] = useState<number | null>(null)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean
    petId: number | null
    petName: string
  }>({
    isOpen: false,
    petId: null,
    petName: '',
  })

  useEffect(() => {
    fetchFavourites()
  }, [])

  const fetchFavourites = async () => {
    try {
      setLoading(true)
      const response = await apiHelpers.getFavorites()
      setFavourites(response.data)
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveConfirm = (pet: FavouritePet) => {
    setConfirmModal({
      isOpen: true,
      petId: pet.id,
      petName: pet.pet.name,
    })
  }

  const handleRemoveFavourite = async () => {
    if (!confirmModal.petId) return

    try {
      setRemovingId(confirmModal.petId)
      await apiHelpers.removeFromFavorites(confirmModal.petId.toString())
      
      setFavourites(prev => prev.filter(fav => fav.id !== confirmModal.petId))
      toast.success('Removed from favourites')
      
      setConfirmModal({ isOpen: false, petId: null, petName: '' })
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setRemovingId(null)
    }
  }

  if (loading) {
    return <Loading message="Loading your favourite pets..." />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              <FaHeart className="inline-block w-8 h-8 text-red-500 mr-3" />
              My Favourites
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Pets you've saved for later
            </p>
          </motion.div>
        </div>

        {/* Favourites Grid */}
        {favourites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Card className="max-w-md mx-auto text-center">
              <FaHeart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                No favourites yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start browsing pets and add them to your favourites to see them here.
              </p>
              <Button
                variant="primary"
                onClick={() => window.location.href = '/'}
              >
                Browse Pets
              </Button>
            </Card>
          </motion.div>
        ) : (
          <>
            {/* Stats */}
            <div className="mb-6">
              <p className="text-gray-600 dark:text-gray-400">
                You have <span className="font-semibold text-primary-600">{favourites.length}</span> favourite pets
              </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favourites.map((favourite, index) => (
                <motion.div
                  key={favourite.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card hover className="overflow-hidden">
                    {/* Pet Image */}
                    <div className="relative h-48 bg-gray-200 dark:bg-gray-700">
                      {favourite.pet.image ? (
                        <img
                          src={getImageUrl(favourite.pet.image)}
                          alt={favourite.pet.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FaHeart className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      <div className="absolute top-3 left-3">
                        <span className={cn(
                          'px-2 py-1 text-xs font-medium rounded-full border',
                          getStatusColor(favourite.pet.pet_status)
                        )}>
                          {favourite.pet.pet_status.toUpperCase()}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveConfirm(favourite)}
                        disabled={removingId === favourite.id}
                        className="absolute top-3 right-3 p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200 group"
                      >
                        {removingId === favourite.id ? (
                          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <FaTrash className="w-4 h-4 text-red-500 group-hover:text-red-600" />
                        )}
                      </button>
                    </div>

                    {/* Pet Info */}
                    <div className="p-4">
                      <div className="mb-3">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                          {favourite.pet.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {favourite.pet.pet_type} • {favourite.pet.breed}
                          {favourite.pet.age && ` • ${favourite.pet.age} years old`}
                        </p>
                      </div>

                      {favourite.pet.color && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <strong>Color:</strong> {favourite.pet.color}
                        </p>
                      )}

                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <FaMapMarkerAlt className="w-3 h-3 mr-1" />
                        <span className="truncate">{favourite.pet.location}</span>
                      </div>

                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                        Added {formatDate(favourite.created_on)}
                      </div>

                      {/* Actions */}
                      <div className="flex space-x-2">
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          leftIcon={<FaEye />}
                          onClick={() => window.location.href = `/pet/${favourite.pet.id}`}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {/* Confirmation Modal */}
        <Modal
          isOpen={confirmModal.isOpen}
          onClose={() => setConfirmModal({ isOpen: false, petId: null, petName: '' })}
          title="Remove from Favourites"
        >
          <div className="text-center">
            <FaTrash className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Remove {confirmModal.petName}?
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to remove this pet from your favourites? This action cannot be undone.
            </p>
            
            <div className="flex space-x-3">
              <Button
                variant="ghost"
                fullWidth
                onClick={() => setConfirmModal({ isOpen: false, petId: null, petName: '' })}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                fullWidth
                loading={removingId === confirmModal.petId}
                onClick={handleRemoveFavourite}
              >
                Remove
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default Favourites