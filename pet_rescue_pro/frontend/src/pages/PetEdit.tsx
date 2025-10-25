import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { useNavigate, useParams } from 'react-router-dom'
import { FaPaw, FaSave, FaArrowLeft } from 'react-icons/fa'

import { useAuth } from '../context/auth'
import { apiHelpers, handleApiError } from '../lib/api'
import { petEditSchema, PetEditFormData } from '../utils/validationSchemas'
import { PET_TYPES, PET_STATUS } from '../utils/constants'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import FormInput from '../components/ui/FormInput'
import Loading from '../components/Loading'
import { cn } from '../utils/cn'

const PetEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PetEditFormData>({
    resolver: yupResolver(petEditSchema),
  })

  const watchedValues = watch()

  useEffect(() => {
    if (!user || !id) return

    const fetchPet = async () => {
      try {
        setLoading(true)
        const response = await apiHelpers.getPets({ id })
        const petData = response.data.find((pet: any) => pet.id === parseInt(id))
        
        if (petData) {
          // Set form values
          setValue('name', petData.name || '')
          setValue('pet_type', petData.pet_type || '')
          setValue('breed', petData.breed || '')
          setValue('age', petData.age || '')
          setValue('color', petData.color || '')
          setValue('location', petData.location || '')
          setValue('description', petData.description || '')
          setValue('is_vaccinated', petData.is_vaccinated || false)
          setValue('pet_status', petData.pet_status || 'lost')
        } else {
          toast.error('Pet not found')
          navigate('/my-pets')
        }
      } catch (error) {
        const errorMessage = handleApiError(error)
        toast.error(errorMessage)
        navigate('/my-pets')
      } finally {
        setLoading(false)
      }
    }

    fetchPet()
  }, [id, user, setValue, navigate])

  const onSubmit = async (data: PetEditFormData) => {
    if (!id) return

    setIsUpdating(true)
    
    try {
      await apiHelpers.updatePet(id, data)
      toast.success('Pet updated successfully!')
      navigate('/my-pets')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setIsUpdating(false)
    }
  }

  if (loading) {
    return <Loading message="Loading pet details..." />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<FaArrowLeft />}
              onClick={() => navigate('/my-pets')}
              className="mr-4"
            >
              Back to My Pets
            </Button>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            <FaPaw className="inline-block w-8 h-8 text-primary-500 mr-3" />
            Edit Pet
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Update your pet's information
          </p>
        </motion.div>

        {/* Edit Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label="Pet Name"
                  {...register('name')}
                  error={errors.name?.message}
                  placeholder="Enter pet's name"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Pet Type
                  </label>
                  <select
                    {...register('pet_type')}
                    className="form-input w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Select pet type</option>
                    {PET_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {errors.pet_type && (
                    <p className="mt-1 text-sm text-error-600">{errors.pet_type.message}</p>
                  )}
                </div>

                <FormInput
                  label="Breed"
                  {...register('breed')}
                  error={errors.breed?.message}
                  placeholder="Enter breed"
                />

                <FormInput
                  label="Age (years)"
                  type="number"
                  {...register('age')}
                  error={errors.age?.message}
                  placeholder="Enter age"
                />

                <FormInput
                  label="Color"
                  {...register('color')}
                  error={errors.color?.message}
                  placeholder="Enter color"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    {...register('pet_status')}
                    className="form-input w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {Object.entries(PET_STATUS).map(([key, value]) => (
                      <option key={key} value={value}>
                        {key.charAt(0) + key.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                  {errors.pet_status && (
                    <p className="mt-1 text-sm text-error-600">{errors.pet_status.message}</p>
                  )}
                </div>
              </div>

              <FormInput
                label="Location"
                {...register('location')}
                error={errors.location?.message}
                placeholder="Enter location"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  {...register('description')}
                  rows={4}
                  className="form-input w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Describe your pet..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-error-600">{errors.description.message}</p>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  {...register('is_vaccinated')}
                  className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Pet is vaccinated
                </label>
              </div>

              <div className="flex space-x-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/my-pets')}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={isUpdating}
                  leftIcon={<FaSave />}
                  className="flex-1"
                >
                  Update Pet
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export default PetEdit
