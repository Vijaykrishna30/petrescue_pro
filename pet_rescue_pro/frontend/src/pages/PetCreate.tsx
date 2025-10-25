import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { FaPaw, FaCamera, FaMapMarkerAlt, FaArrowLeft, FaSave } from 'react-icons/fa'

import { apiHelpers, handleApiError } from '../lib/api'
import { petEditSchema, PetEditFormData } from '../utils/validationSchemas'
import { PET_TYPES, PET_STATUS } from '../utils/constants'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import FormInput from '../components/ui/FormInput'
import { cn } from '../utils/cn'

// Simple MapPicker placeholder
const MapPicker: React.FC<{
  latitude?: number | null
  longitude?: number | null
  onChange: (lat: number | null, lng: number | null) => void
}> = ({ latitude, longitude, onChange }) => {
  return (
    <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mt-4 text-center bg-gray-50 dark:bg-gray-800">
      <div className="h-44 flex items-center justify-center">
        <div className="text-center">
          <FaMapMarkerAlt className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">
            Map picker placeholder — click to set coordinates
          </p>
          <p className="text-xs text-gray-400 mt-1">
            (Interactive map integration coming soon)
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onChange(12.9716, 77.5946)}
        className="mt-3"
      >
        Set Example Coords (Bengaluru)
      </Button>
      {latitude && longitude && (
        <p className="text-xs text-gray-500 mt-2">
          Coordinates: {latitude.toFixed(4)}, {longitude.toFixed(4)}
        </p>
      )}
    </div>
  )
}

const PetCreate: React.FC = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PetEditFormData>({
    resolver: yupResolver(petEditSchema),
    defaultValues: {
      pet_status: 'found',
      is_vaccinated: false,
    },
  })

  const watchedValues = watch()

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setImageFile(file)
    if (file) {
      setPreview(URL.createObjectURL(file))
    } else {
      setPreview(null)
    }
  }

  const onSubmit = async (data: PetEditFormData) => {
    setIsSubmitting(true)
    
    try {
      const formData = new FormData()
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          formData.append(key, String(value))
        }
      })
      
      // Add image if selected
      if (imageFile) {
        formData.append('image', imageFile)
      }
      
      // Add coordinates if set
      if (latitude !== null) formData.append('latitude', String(latitude))
      if (longitude !== null) formData.append('longitude', String(longitude))

      const response = await apiHelpers.submitPetRequest(formData)
      toast.success('Pet created successfully!')
      navigate(`/pet/${response.data.pet_id}`)
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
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
            Add New Pet
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Register a new pet in the system
          </p>
        </motion.div>

        {/* Create Form */}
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

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Photo (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFile}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer flex flex-col items-center space-y-2"
                  >
                    <FaCamera className="w-8 h-8 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload a photo
                    </span>
                  </label>
                </div>
                
                {preview && (
                  <div className="mt-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full max-w-xs mx-auto h-48 object-cover rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Map Picker */}
              <MapPicker
                latitude={latitude}
                longitude={longitude}
                onChange={(lat, lng) => {
                  setLatitude(lat)
                  setLongitude(lng)
                }}
              />

              {/* Vaccination Status */}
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
                  loading={isSubmitting}
                  leftIcon={<FaSave />}
                  className="flex-1"
                >
                  Create Pet
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export default PetCreate
