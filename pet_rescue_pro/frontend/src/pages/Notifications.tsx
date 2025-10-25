import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { 
  FaBell, 
  FaCheck, 
  FaTrash, 
  FaPaw, 
  FaHeart, 
  FaExclamationTriangle,
  FaInfoCircle
} from 'react-icons/fa'

import { apiHelpers, handleApiError } from '../lib/api'
import { timeAgo } from '../utils/helpers'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import Loading from '../components/Loading'
import { cn } from '../utils/cn'

interface Notification {
  id: number
  message: string
  is_read: boolean
  created_on: string
  notification_type?: 'info' | 'success' | 'warning' | 'error'
  pet?: {
    id: number
    name: string
    pet_type: string
  }
}

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [markingRead, setMarkingRead] = useState<number | null>(null)
  const [clearingAll, setClearingAll] = useState(false)
  const [confirmClearModal, setConfirmClearModal] = useState(false)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const response = await apiHelpers.getNotifications()
      setNotifications(response.data)
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId: number) => {
    try {
      setMarkingRead(notificationId)
      await apiHelpers.markNotificationRead(notificationId.toString())
      
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      )
      
      toast.success('Notification marked as read')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setMarkingRead(null)
    }
  }

  const clearAllNotifications = async () => {
    try {
      setClearingAll(true)
      await apiHelpers.clearAllNotifications()
      
      setNotifications([])
      setConfirmClearModal(false)
      toast.success('All notifications cleared')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setClearingAll(false)
    }
  }

  const getNotificationIcon = (notification: Notification) => {
    if (notification.pet) {
      return <FaPaw className="w-5 h-5 text-primary-500" />
    }
    
    switch (notification.notification_type) {
      case 'success':
        return <FaCheck className="w-5 h-5 text-success-500" />
      case 'warning':
        return <FaExclamationTriangle className="w-5 h-5 text-warning-500" />
      case 'error':
        return <FaExclamationTriangle className="w-5 h-5 text-error-500" />
      default:
        return <FaInfoCircle className="w-5 h-5 text-accent-500" />
    }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  if (loading) {
    return <Loading message="Loading your notifications..." />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                <FaBell className="inline-block w-8 h-8 text-primary-500 mr-3" />
                Notifications
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Stay updated with your pet activities
              </p>
            </div>
            
            {notifications.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmClearModal(true)}
                leftIcon={<FaTrash />}
              >
                Clear All
              </Button>
            )}
          </motion.div>
        </div>

        {/* Stats */}
        {notifications.length > 0 && (
          <div className="mb-6 flex items-center space-x-6">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {notifications.length}
              </span> total notifications
            </div>
            {unreadCount > 0 && (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-semibold text-primary-600">
                  {unreadCount}
                </span> unread
              </div>
            )}
          </div>
        )}

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Card className="max-w-md mx-auto text-center">
              <FaBell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                No notifications yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                When you have updates about your pets or activities, they'll appear here.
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
          <div className="space-y-4">
            {notifications.map((notification, index) => (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  className={cn(
                    'transition-all duration-200',
                    !notification.is_read && 'border-l-4 border-l-primary-500 bg-primary-50/50 dark:bg-primary-900/10'
                  )}
                >
                  <div className="flex items-start space-x-4">
                    {/* Icon */}
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className={cn(
                            'text-sm',
                            notification.is_read
                              ? 'text-gray-600 dark:text-gray-400'
                              : 'text-gray-900 dark:text-gray-100 font-medium'
                          )}>
                            {notification.message}
                          </p>
                          
                          {notification.pet && (
                            <div className="mt-2 flex items-center space-x-2">
                              <FaPaw className="w-3 h-3 text-primary-500" />
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {notification.pet.name} ({notification.pet.pet_type})
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2 ml-4">
                          <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                            {timeAgo(notification.created_on)}
                          </span>
                          
                          {!notification.is_read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsRead(notification.id)}
                              loading={markingRead === notification.id}
                              className="text-xs"
                            >
                              <FaCheck className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Clear All Confirmation Modal */}
        <Modal
          isOpen={confirmClearModal}
          onClose={() => setConfirmClearModal(false)}
          title="Clear All Notifications"
        >
          <div className="text-center">
            <FaTrash className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Clear all notifications?
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              This will permanently delete all your notifications. This action cannot be undone.
            </p>
            
            <div className="flex space-x-3">
              <Button
                variant="ghost"
                fullWidth
                onClick={() => setConfirmClearModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                fullWidth
                loading={clearingAll}
                onClick={clearAllNotifications}
              >
                Clear All
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default Notifications