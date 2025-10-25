import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt, 
  FaLock,
  FaTrash,
  FaEdit,
  FaSave,
  FaTimes
} from 'react-icons/fa'

import { useAuth } from '../context/auth'
import { apiHelpers, handleApiError } from '../lib/api'
import { 
  profileUpdateSchema, 
  changePasswordSchema,
  ProfileUpdateFormData,
  ChangePasswordFormData 
} from '../utils/validationSchemas'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import FormInput from '../components/ui/FormInput'
import Modal from '../components/ui/Modal'
import { formatDate } from '../utils/helpers'

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [passwordModal, setPasswordModal] = useState(false)
  const [deactivateModal, setDeactivateModal] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isDeactivating, setIsDeactivating] = useState(false)

  // Profile form
  const profileForm = useForm<ProfileUpdateFormData>({
    resolver: yupResolver(profileUpdateSchema),
    defaultValues: {
      username: user?.username || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
    },
  })

  // Password form
  const passwordForm = useForm<ChangePasswordFormData>({
    resolver: yupResolver(changePasswordSchema),
  })

  const handleProfileUpdate = async (data: ProfileUpdateFormData) => {
    try {
      setIsUpdating(true)
      const response = await apiHelpers.updateProfile(data)
      
      updateUser(response.data)
      setIsEditing(false)
      toast.success('Profile updated successfully!')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setIsUpdating(false)
    }
  }

  const handlePasswordChange = async (data: ChangePasswordFormData) => {
    try {
      setIsChangingPassword(true)
      await apiHelpers.changePassword({
        current_password: data.currentPassword,
        new_password: data.newPassword,
      })
      
      passwordForm.reset()
      setPasswordModal(false)
      toast.success('Password changed successfully!')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleDeactivateAccount = async () => {
    try {
      setIsDeactivating(true)
      await apiHelpers.deactivateAccount()
      
      toast.success('Account deactivated successfully')
      // Redirect to login or home page
      window.location.href = '/login'
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setIsDeactivating(false)
    }
  }

  const cancelEdit = () => {
    profileForm.reset()
    setIsEditing(false)
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Please log in to view your profile
          </h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              <FaUser className="inline-block w-8 h-8 text-primary-500 mr-3" />
              My Profile
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Manage your account information and settings
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="lg:col-span-1">
            <Card>
              <div className="text-center">
                {/* Avatar */}
                <div className="w-24 h-24 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>

                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  {user.first_name && user.last_name 
                    ? `${user.first_name} ${user.last_name}`
                    : user.username
                  }
                </h2>
                
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  {user.email}
                </p>

                <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 mb-4">
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </div>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Member since {formatDate(user.created_on)}
                </p>
              </div>
            </Card>

            {/* Quick Actions */}
            <Card className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Button
                  variant="outline"
                  fullWidth
                  leftIcon={<FaLock />}
                  onClick={() => setPasswordModal(true)}
                >
                  Change Password
                </Button>
                <Button
                  variant="danger"
                  fullWidth
                  leftIcon={<FaTrash />}
                  onClick={() => setDeactivateModal(true)}
                >
                  Deactivate Account
                </Button>
              </div>
            </Card>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2">
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Profile Information
                </h3>
                {!isEditing ? (
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<FaEdit />}
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<FaTimes />}
                      onClick={cancelEdit}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<FaSave />}
                      loading={isUpdating}
                      onClick={profileForm.handleSubmit(handleProfileUpdate)}
                    >
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>

              <form onSubmit={profileForm.handleSubmit(handleProfileUpdate)}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormInput
                    label="First Name"
                    {...profileForm.register('first_name')}
                    error={profileForm.formState.errors.first_name?.message}
                    disabled={!isEditing}
                    leftIcon={<FaUser />}
                  />

                  <FormInput
                    label="Last Name"
                    {...profileForm.register('last_name')}
                    error={profileForm.formState.errors.last_name?.message}
                    disabled={!isEditing}
                    leftIcon={<FaUser />}
                  />

                  <FormInput
                    label="Username"
                    {...profileForm.register('username')}
                    error={profileForm.formState.errors.username?.message}
                    disabled={!isEditing}
                    leftIcon={<FaUser />}
                  />

                  <FormInput
                    label="Email"
                    type="email"
                    {...profileForm.register('email')}
                    error={profileForm.formState.errors.email?.message}
                    disabled={!isEditing}
                    leftIcon={<FaEnvelope />}
                  />

                  <FormInput
                    label="Phone"
                    {...profileForm.register('phone')}
                    error={profileForm.formState.errors.phone?.message}
                    disabled={!isEditing}
                    leftIcon={<FaPhone />}
                  />

                  <div className="md:col-span-2">
                    <FormInput
                      label="Address"
                      {...profileForm.register('address')}
                      error={profileForm.formState.errors.address?.message}
                      disabled={!isEditing}
                      leftIcon={<FaMapMarkerAlt />}
                    />
                  </div>
                </div>
              </form>
            </Card>
          </div>
        </div>

        {/* Change Password Modal */}
        <Modal
          isOpen={passwordModal}
          onClose={() => {
            setPasswordModal(false)
            passwordForm.reset()
          }}
          title="Change Password"
        >
          <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)}>
            <div className="space-y-4">
              <FormInput
                label="Current Password"
                type="password"
                {...passwordForm.register('currentPassword')}
                error={passwordForm.formState.errors.currentPassword?.message}
                leftIcon={<FaLock />}
              />

              <FormInput
                label="New Password"
                type="password"
                {...passwordForm.register('newPassword')}
                error={passwordForm.formState.errors.newPassword?.message}
                leftIcon={<FaLock />}
              />

              <FormInput
                label="Confirm New Password"
                type="password"
                {...passwordForm.register('confirmPassword')}
                error={passwordForm.formState.errors.confirmPassword?.message}
                leftIcon={<FaLock />}
              />
            </div>

            <div className="flex space-x-3 mt-6">
              <Button
                variant="ghost"
                fullWidth
                onClick={() => {
                  setPasswordModal(false)
                  passwordForm.reset()
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={isChangingPassword}
              >
                Change Password
              </Button>
            </div>
          </form>
        </Modal>

        {/* Deactivate Account Modal */}
        <Modal
          isOpen={deactivateModal}
          onClose={() => setDeactivateModal(false)}
          title="Deactivate Account"
        >
          <div className="text-center">
            <FaTrash className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Deactivate your account?
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              This will deactivate your account and you won't be able to access your pets or favourites. 
              You can reactivate your account by contacting support.
            </p>
            
            <div className="flex space-x-3">
              <Button
                variant="ghost"
                fullWidth
                onClick={() => setDeactivateModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                fullWidth
                loading={isDeactivating}
                onClick={handleDeactivateAccount}
              >
                Deactivate Account
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default Profile