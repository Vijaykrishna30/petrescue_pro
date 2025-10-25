import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { 
  FaPaw, 
  FaMapMarkerAlt, 
  FaCamera, 
  FaHeart,
  FaArrowLeft,
  FaArrowRight,
  FaCheck
} from 'react-icons/fa'

import { petReportSchema, PetReportFormData } from '../utils/validationSchemas'
import { apiHelpers, handleApiError } from '../lib/api'
import { PET_TYPES, PET_STATUS } from '../utils/constants'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import FormInput from '../components/ui/FormInput'
import FormTextarea from '../components/ui/FormTextarea'
import { cn } from '../utils/cn'

const ReportPet: React.FC = () => {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    trigger,
  } = useForm<PetReportFormData>({
    resolver: yupResolver(petReportSchema),
    mode: 'onBlur',
    defaultValues: {
      is_vaccinated: false,
    },
  })

  const watchedValues = watch()

  const steps = [
    {
      id: 1,
      title: 'Basic Information',
      description: 'Tell us about the pet',
      icon: FaPaw,
    },
    {
      id: 2,
      title: 'Location & Description',
      description: 'Where and when did you see the pet?',
      icon: FaMapMarkerAlt,
    },
    {
      id: 3,
      title: 'Health Information',
      description: 'Any health details you know',
      icon: FaHeart,
    },
    {
      id: 4,
      title: 'Photos',
      description: 'Add photos to help identify the pet',
      icon: FaCamera,
    },
  ]

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length + selectedImages.length > 5) {
      toast.error('Maximum 5 images allowed')
      return
    }

    setSelectedImages(prev => [...prev, ...files])
    
    // Create previews
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target?.result as string])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const nextStep = async () => {
    console.log('nextStep called, current step:', currentStep, 'steps length:', steps.length)
    
    // Simple validation check for required steps
    if (currentStep === 1) {
      const isValid = await trigger(['name', 'pet_type', 'pet_status'])
      if (!isValid) {
        console.log('Step 1 validation failed')
        return
      }
    } else if (currentStep === 2) {
      const isValid = await trigger(['location', 'description'])
      if (!isValid) {
        console.log('Step 2 validation failed')
        return
      }
    }
    
    // Move to next step
    if (currentStep < steps.length) {
      const newStep = currentStep + 1
      console.log('Moving to step:', newStep)
      setCurrentStep(newStep)
    } else {
      console.log('Already at last step')
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const getFieldsForStep = (step: number): (keyof PetReportFormData)[] => {
    switch (step) {
      case 1:
        return ['name', 'pet_type', 'pet_status']
      case 2:
        return ['location', 'description']
      case 3:
        return [] // Optional fields
      case 4:
        return [] // Optional fields
      default:
        return []
    }
  }

  const onSubmit = async (data: PetReportFormData) => {
    if (currentStep < steps.length) {
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const formData = new FormData()
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          formData.append(key, String(value))
        }
      })
      
      // Add images
      selectedImages.forEach((image, index) => {
        formData.append(`image_${index}`, image)
      })
      
      const response = await apiHelpers.submitPetRequest(formData)
      
      toast.success('Pet report submitted successfully!')
      navigate('/dashboard')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <FormInput
              label="Pet Name"
              {...register('name')}
              error={errors.name?.message}
              placeholder="What's the pet's name?"
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Pet Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {PET_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setValue('pet_type', type)}
                    className={cn(
                      'p-3 rounded-lg border-2 text-sm font-medium transition-all duration-200',
                      watchedValues.pet_type === type
                        ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
              {errors.pet_type && (
                <p className="mt-1 text-sm text-error-600">{errors.pet_type.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(PET_STATUS).map(([key, value]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setValue('pet_status', value)}
                    className={cn(
                      'p-3 rounded-lg border-2 text-sm font-medium transition-all duration-200',
                      watchedValues.pet_status === value
                        ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                    )}
                  >
                    {key === 'LOST' && '😢 Lost'}
                    {key === 'FOUND' && '😊 Found'}
                    {key === 'ADOPT' && '❤️ For Adoption'}
                  </button>
                ))}
              </div>
              {errors.pet_status && (
                <p className="mt-1 text-sm text-error-600">{errors.pet_status.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Breed (Optional)"
                {...register('breed')}
                error={errors.breed?.message}
                placeholder="e.g., Golden Retriever"
              />
              
              <FormInput
                label="Age (Optional)"
                type="number"
                {...register('age')}
                error={errors.age?.message}
                placeholder="Age in years"
              />
            </div>

            <FormInput
              label="Color (Optional)"
              {...register('color')}
              error={errors.color?.message}
              placeholder="e.g., Brown and white"
            />
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <FormInput
              label="Location"
              {...register('location')}
              error={errors.location?.message}
              placeholder="Where was the pet last seen?"
              leftIcon={<FaMapMarkerAlt />}
            />

            <FormTextarea
              label="Description"
              {...register('description')}
              error={errors.description?.message}
              rows={4}
              placeholder="Describe the pet's appearance, behavior, or any other details that might help..."
            />

            <FormInput
              label="Specific Report Location (Optional)"
              {...register('report_location')}
              error={errors.report_location?.message}
              placeholder="More specific location details"
            />
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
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

            <FormTextarea
              label="Vaccination Details (Optional)"
              {...register('vaccinations')}
              error={errors.vaccinations?.message}
              rows={3}
              placeholder="List any known vaccinations..."
            />

            <FormTextarea
              label="Health Notes (Optional)"
              {...register('health_notes')}
              error={errors.health_notes?.message}
              rows={3}
              placeholder="Any health conditions, medications, or special needs..."
            />
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Pet Photos (Optional, max 5)
              </label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center space-y-2"
                >
                  <FaCamera className="w-8 h-8 text-gray-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Click to upload photos or drag and drop
                  </span>
                  <span className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 5MB each
                  </span>
                </label>
              </div>
            </div>

            {imagePreviews.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Selected Photos ({imagePreviews.length}/5)
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen hero-bg dark:hero-bg-dark py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-bold gradient-text mb-4"
          >
            Report a Pet
          </motion.h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Help reunite pets with their families or find them loving homes
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = currentStep === step.id
              const isCompleted = currentStep > step.id
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-200',
                        isActive
                          ? 'border-primary-500 bg-primary-500 text-white'
                          : isCompleted
                          ? 'border-success-500 bg-success-500 text-white'
                          : 'border-gray-300 bg-white text-gray-400 dark:border-gray-600 dark:bg-gray-800'
                      )}
                    >
                      {isCompleted ? <FaCheck className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <div className="mt-2 text-center">
                      <div className={cn(
                        'text-xs font-medium',
                        isActive || isCompleted
                          ? 'text-primary-600 dark:text-primary-400'
                          : 'text-gray-500'
                      )}>
                        {step.title}
                      </div>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        'flex-1 h-0.5 mx-4 transition-all duration-200',
                        currentStep > step.id
                          ? 'bg-success-500'
                          : 'bg-gray-300 dark:bg-gray-600'
                      )}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Form */}
        <Card className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit(onSubmit)} onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              // Only allow form submission on last step
              if (currentStep === steps.length) {
                handleSubmit(onSubmit)()
              } else {
                nextStep()
              }
            }
          }}>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {steps[currentStep - 1]?.title || `Step ${currentStep}`}
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {steps[currentStep - 1]?.description || `Step ${currentStep} content`}
              </p>

            </div>

            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {renderStepContent()}
            </motion.div>



            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="button"
                variant="ghost"
                onClick={prevStep}
                disabled={currentStep === 1}
                leftIcon={<FaArrowLeft />}
              >
                Previous
              </Button>

              {currentStep < steps.length ? (
                <Button
                  type="button"
                  variant="primary"
                  onClick={(e) => {
                    e.preventDefault()
                    nextStep()
                  }}
                  rightIcon={<FaArrowRight />}
                >
                  Next
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  loading={isSubmitting}
                  rightIcon={<FaCheck />}

                >
                  Submit Report
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default ReportPet