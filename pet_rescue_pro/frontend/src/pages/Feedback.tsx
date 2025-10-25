import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-toastify'
import { FaPlus, FaHeart, FaUser, FaClock, FaImage, FaTimes } from 'react-icons/fa'
import * as yup from 'yup'

import { apiHelpers, handleApiError } from '../lib/api'
import { formatDate, getImageUrl } from '../utils/helpers'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import FormInput from '../components/ui/FormInput'
import FormTextarea from '../components/ui/FormTextarea'
import Loading from '../components/Loading'

// Story validation schema
const storySchema = yup.object({
  title: yup.string().required('Title is required'),
  description: yup.string().min(20, 'Description must be at least 20 characters').required('Description is required'),
  is_anonymous: yup.boolean().default(false),
})

type StoryFormData = yup.InferType<typeof storySchema>

interface Story {
  id: number
  title: string
  description: string
  username: string
  image?: string
  is_anonymous: boolean
  created_on: string
}

const Feedback: React.FC = () => {
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<StoryFormData>({
    resolver: yupResolver(storySchema),
  })

  useEffect(() => {
    fetchStories()
  }, [])

  const fetchStories = async () => {
    try {
      setLoading(true)
      const response = await apiHelpers.getFeedback()
      setStories(response.data)
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB')
        return
      }
      
      setSelectedImage(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setSelectedImage(null)
    setImagePreview(null)
  }

  const onSubmit = async (data: StoryFormData) => {
    setIsSubmitting(true)
    
    try {
      const formData = new FormData()
      formData.append('title', data.title)
      formData.append('description', data.description)
      formData.append('is_anonymous', data.is_anonymous.toString())
      
      if (selectedImage) {
        formData.append('image', selectedImage)
      }

      const response = await apiHelpers.submitFeedback(formData)
      
      // Add new story to the beginning of the list
      setStories(prev => [response.data.story, ...prev])
      
      toast.success('Story posted successfully!')
      setIsModalOpen(false)
      reset()
      removeImage()
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            Community Stories
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Share your pet rescue experiences and read heartwarming stories from our community
          </p>
        </motion.div>

        {/* Stories Grid */}
        {loading ? (
          <Loading message="Loading community stories..." />
        ) : stories.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Card className="max-w-md mx-auto text-center">
              <FaHeart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                No stories yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Be the first to share your pet rescue story with the community!
              </p>
              <Button
                variant="primary"
                onClick={() => setIsModalOpen(true)}
                leftIcon={<FaPlus />}
              >
                Share Your Story
              </Button>
            </Card>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((story, index) => (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card hover className="h-full overflow-hidden">
                  {/* Story Image */}
                  {story.image && (
                    <div className="h-48 bg-gray-200 dark:bg-gray-700">
                      <img
                        src={getImageUrl(story.image)}
                        alt={story.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Story Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      {story.title}
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                      {truncateText(story.description)}
                    </p>

                    {/* Story Meta */}
                    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-2">
                        <FaUser className="w-3 h-3" />
                        <span>{story.username}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FaClock className="w-3 h-3" />
                        <span>{formatDate(story.created_on)}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Floating Add Story Button */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5 }}
          className="fixed bottom-8 right-8 z-50"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            animate={{ 
              boxShadow: [
                '0 0 0 0 rgba(20, 184, 166, 0.4)',
                '0 0 0 10px rgba(20, 184, 166, 0)',
                '0 0 0 0 rgba(20, 184, 166, 0)'
              ]
            }}
            transition={{ 
              boxShadow: { duration: 2, repeat: Infinity }
            }}
            onClick={() => setIsModalOpen(true)}
            className="w-16 h-16 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
          >
            <FaPlus className="w-6 h-6" />
          </motion.button>
        </motion.div>

        {/* Add Story Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            reset()
            removeImage()
          }}
          title="Share Your Story"
          className="max-w-2xl"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <FormInput
              label="Story Title"
              placeholder="Give your story a catchy title..."
              {...register('title')}
              error={errors.title?.message}
            />

            <FormTextarea
              label="Your Story"
              placeholder="Share your pet rescue experience, adoption journey, or heartwarming moment..."
              rows={6}
              {...register('description')}
              error={errors.description?.message}
            />

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Add Photo (Optional)
              </label>
              
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <FaTimes className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="story-image"
                  />
                  <label
                    htmlFor="story-image"
                    className="cursor-pointer flex flex-col items-center space-y-2"
                  >
                    <FaImage className="w-8 h-8 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload a photo
                    </span>
                    <span className="text-xs text-gray-500">
                      PNG, JPG up to 5MB
                    </span>
                  </label>
                </div>
              )}
            </div>

            {/* Anonymous Option */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                {...register('is_anonymous')}
                className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500"
              />
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Post anonymously
              </label>
            </div>

            {/* Submit Button */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                fullWidth
                onClick={() => {
                  setIsModalOpen(false)
                  reset()
                  removeImage()
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={isSubmitting}
                leftIcon={<FaHeart />}
              >
                Share Story
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  )
}

export default Feedback