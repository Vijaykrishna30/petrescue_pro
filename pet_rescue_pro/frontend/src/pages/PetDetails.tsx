import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FaPaw, FaMapMarkerAlt, FaHeart, FaClipboardList } from 'react-icons/fa'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import { apiHelpers, handleApiError } from '../lib/api'
import { useAuth } from '../context/auth'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Loading from '../components/Loading'

interface PetData {
  pet: {
    id: number
    name: string
    pet_type: string
    breed: string
    age?: number
    color: string
    location: string
    pet_status: string
    is_vaccinated: boolean
    image?: string
    created_on: string
  }
  medical_history: Array<{
    id: number
    vaccinations: string
    health_notes: string
  }>
  reports: Array<{
    id: number
    report_type: string
    report_location: string
    description: string
    report_date: string
  }>
}

export default function PetDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [data, setData] = useState<PetData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)
  const [favoriteId, setFavoriteId] = useState<number | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    const fetchPetDetails = async () => {
      if (!user || !id) return
      
      try {
        setLoading(true)
        const response = await apiHelpers.getPetDetails(id)
        setData(response.data)
        
        // Check if this pet is in favorites
        const favoritesResponse = await apiHelpers.getFavorites()
        const favorite = favoritesResponse.data.find((fav: any) => fav.pet.id === parseInt(id))
        if (favorite) {
          setIsFavorite(true)
          setFavoriteId(favorite.id)
        }
      } catch (error) {
        const errorMessage = handleApiError(error)
        toast.error(errorMessage)
        navigate('/dashboard')
      } finally {
        setLoading(false)
      }
    }

    fetchPetDetails()
  }, [id, user, navigate])

  const toggleFavorite = async () => {
    if (!data || !id) return
    
    try {
      if (isFavorite && favoriteId) {
        // Remove from favorites
        await apiHelpers.removeFromFavorites(favoriteId.toString())
        setIsFavorite(false)
        setFavoriteId(null)
        toast.success(`${data.pet.name} removed from favorites`)
      } else {
        // Add to favorites
        const response = await apiHelpers.addToFavorites(id)
        setIsFavorite(true)
        setFavoriteId(response.data.id)
        toast.success(`${data.pet.name} added to favorites`)
      }
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    }
  }

  if (loading) return <Loading />

  if (!data) {
    return (
      <div className="min-h-screen hero-bg dark:hero-bg-dark flex items-center justify-center">
        <Card className="text-center">
          <div className="p-8">
            <FaPaw className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Pet Not Found
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              The pet you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const { pet, medical_history, reports } = data

  return (
    <div className="min-h-screen hero-bg dark:hero-bg-dark py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mb-4"
          >
            ← Back to Dashboard
          </Button>
          
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-2">
              {pet.name}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
              {pet.pet_type} • {pet.pet_status.charAt(0).toUpperCase() + pet.pet_status.slice(1)}
            </p>
            
            {/* Favorite Button */}
            <Button
              variant={isFavorite ? "danger" : "outline"}
              onClick={toggleFavorite}
              leftIcon={<FaHeart />}
              className="mb-4"
            >
              {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pet Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <div className="flex items-center mb-4">
                <FaPaw className="w-5 h-5 text-primary-500 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Pet Information
                </h2>
              </div>
              
              {pet.image && (
                <div className="mb-6">
                  <img
                    src={pet.image}
                    alt={pet.name}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Type
                    </label>
                    <p className="text-gray-900 dark:text-gray-100">{pet.pet_type}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Breed
                    </label>
                    <p className="text-gray-900 dark:text-gray-100">{pet.breed || 'Unknown'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Age
                    </label>
                    <p className="text-gray-900 dark:text-gray-100">
                      {pet.age ? `${pet.age} years` : 'Unknown'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Color
                    </label>
                    <p className="text-gray-900 dark:text-gray-100">{pet.color || 'Unknown'}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center">
                    <FaMapMarkerAlt className="w-4 h-4 mr-1" />
                    Location
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">{pet.location}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Vaccination Status
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {pet.is_vaccinated ? '✅ Vaccinated' : '❌ Not Vaccinated'}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Reported On
                  </label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {new Date(pet.created_on).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Medical History & Reports */}
          <div className="space-y-8">
            {/* Medical History */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <div className="flex items-center mb-4">
                  <FaHeart className="w-5 h-5 text-red-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Medical History
                  </h2>
                </div>
                
                {medical_history.length > 0 ? (
                  <div className="space-y-4">
                    {medical_history.map((record) => (
                      <div key={record.id} className="border-l-4 border-primary-500 pl-4">
                        {record.vaccinations && (
                          <div className="mb-2">
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                              Vaccinations
                            </label>
                            <p className="text-gray-900 dark:text-gray-100">{record.vaccinations}</p>
                          </div>
                        )}
                        {record.health_notes && (
                          <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                              Health Notes
                            </label>
                            <p className="text-gray-900 dark:text-gray-100">{record.health_notes}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 italic">
                    No medical history available
                  </p>
                )}
              </Card>
            </motion.div>

            {/* Reports */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <div className="flex items-center mb-4">
                  <FaClipboardList className="w-5 h-5 text-blue-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Reports
                  </h2>
                </div>
                
                {reports.length > 0 ? (
                  <div className="space-y-4">
                    {reports.map((report) => (
                      <div key={report.id} className="border-l-4 border-blue-500 pl-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            {report.report_type.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(report.report_date).toLocaleDateString()}
                          </span>
                        </div>
                        
                        {report.report_location && (
                          <div className="mb-2">
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                              Location
                            </label>
                            <p className="text-gray-900 dark:text-gray-100">{report.report_location}</p>
                          </div>
                        )}
                        
                        {report.description && (
                          <div>
                            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                              Description
                            </label>
                            <p className="text-gray-900 dark:text-gray-100">{report.description}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 italic">
                    No reports available
                  </p>
                )}
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
