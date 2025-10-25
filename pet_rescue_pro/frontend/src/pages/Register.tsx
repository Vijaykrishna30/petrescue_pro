import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { Link, useNavigate } from 'react-router-dom'
import { FaEnvelope, FaLock, FaPaw, FaUser, FaPhone, FaMapMarkerAlt } from 'react-icons/fa'

import { useAuth } from '../context/auth'
import { registerSchema, RegisterFormData } from '../utils/validationSchemas'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import FormInput from '../components/ui/FormInput'
import FormTextarea from '../components/ui/FormTextarea'

const Register: React.FC = () => {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    
    try {
      // Transform data to match backend expectations
      const payload = {
        ...data,
        username: data.username || data.email,
        password_confirm: data.confirmPassword, // Backend expects password_confirm
      }
      
      // Remove confirmPassword as backend doesn't expect it
      delete (payload as any).confirmPassword
      
      await registerUser(payload)
      toast.success('Account created successfully! Welcome to PetRescue Pro!')
      navigate('/login')
    } catch (error: any) {
      const errorData = error?.response?.data
      let errorMessage = 'Registration failed'
      
      if (errorData) {
        if (typeof errorData === 'string') {
          errorMessage = errorData
        } else if (errorData.detail) {
          errorMessage = errorData.detail
        } else if (typeof errorData === 'object') {
          const parts: string[] = []
          Object.entries(errorData).forEach(([key, value]) => {
            if (Array.isArray(value)) {
              parts.push(`${key}: ${value.join(', ')}`)
            } else {
              parts.push(`${key}: ${String(value)}`)
            }
          })
          errorMessage = parts.join('. ')
        }
      } else if (error.message) {
        errorMessage = error.message
      }
      
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen hero-bg dark:hero-bg-dark py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mb-6">
            <FaPaw className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-2">
            Join PetRescue Pro
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg max-w-md mx-auto">
            Create your account and start helping pets find their way home
          </p>
        </motion.div>

        {/* Registration Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="glass dark:glass-dark">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label="Username (Optional)"
                  placeholder="Choose a username"
                  leftIcon={<FaUser />}
                  helperText="Leave blank to use your email as username"
                  {...register('username')}
                  error={errors.username?.message}
                />

                <FormInput
                  label="Email Address"
                  type="email"
                  placeholder="Enter your email"
                  leftIcon={<FaEnvelope />}
                  {...register('email')}
                  error={errors.email?.message}
                />

                <FormInput
                  label="Password"
                  type="password"
                  placeholder="Create a password"
                  leftIcon={<FaLock />}
                  helperText="Must be at least 6 characters long"
                  {...register('password')}
                  error={errors.password?.message}
                />

                <FormInput
                  label="Confirm Password"
                  type="password"
                  placeholder="Confirm your password"
                  leftIcon={<FaLock />}
                  {...register('confirmPassword')}
                  error={errors.confirmPassword?.message}
                />

                <FormInput
                  label="Phone Number (Optional)"
                  type="tel"
                  placeholder="Your phone number"
                  leftIcon={<FaPhone />}
                  {...register('phone')}
                  error={errors.phone?.message}
                />

                <div className="md:col-span-2">
                  <FormTextarea
                    label="Address (Optional)"
                    placeholder="Your address (helps with local pet matching)"
                    leftIcon={<FaMapMarkerAlt />}
                    rows={3}
                    {...register('address')}
                    error={errors.address?.message}
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
              >
                Create Account
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-gray-800 text-gray-500">
                    Already have an account?
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                size="lg"
                fullWidth
                onClick={() => navigate('/login')}
              >
                Sign In Instead
              </Button>
            </form>
          </Card>
        </motion.div>

        {/* Footer Links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mt-8 space-y-4"
        >
          <div className="flex items-center justify-center space-x-4 text-sm">
            <Link
              to="/feedback"
              className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
            >
              Need Help?
            </Link>
            <span className="text-gray-400">•</span>
            <Link
              to="/"
              className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
            >
              Back to Home
            </Link>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            By creating an account, you agree to help pets find loving homes and follow our community guidelines.
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default Register
