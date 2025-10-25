import axios, { AxiosError, AxiosResponse } from 'axios'
import { toast } from 'react-toastify'
import { STORAGE_KEYS } from '../utils/constants'

// API Configuration
const runtimeBase = (typeof window !== 'undefined' && (window as any).__API_BASE) || null
const baseURL = runtimeBase || import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api'

// Create axios instance
const api = axios.create({
  baseURL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Handle multipart/form-data
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any

    // Handle 401 errors (token refresh)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
      if (refreshToken) {
        try {
          const response = await axios.post(`${baseURL}/auth/token/refresh/`, {
            refresh: refreshToken,
          })
          
          const { access } = response.data
          localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access)
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${access}`
          return axios(originalRequest)
        } catch (refreshError) {
          // Refresh failed, redirect to login
          localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
          localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
          
          // Only redirect if not already on login page
          if (window.location.pathname !== '/login') {
            window.location.href = '/login'
            toast.error('Session expired. Please login again.')
          }
        }
      } else {
        // No refresh token, redirect to login
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
          toast.error('Please login to continue.')
        }
      }
    }

    // Handle network errors
    if (!error.response) {
      toast.error('Network error. Please check your connection.')
    }

    // Handle server errors
    if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.')
    }

    return Promise.reject(error)
  }
)

// API helper functions
export const apiHelpers = {
  // Auth
  login: (credentials: { username: string; password: string }) =>
    api.post('/auth/token/', credentials),
  
  register: (userData: any) =>
    api.post('/auth/register/', userData),
  
  refreshToken: (refresh: string) =>
    api.post('/auth/token/refresh/', { refresh }),
  
  getUserDetails: () =>
    api.get('/user-details/'),

  // Pets
  getPets: (params?: any) =>
    api.get('/pets/', { params }),
  
  getMyPets: () =>
    api.get('/pets/my/'),
  
  getPetDetails: (id: string) =>
    api.get(`/pet/${id}/details/`),
  
  createPet: (petData: FormData) =>
    api.post('/pets/', petData),
  
  updatePet: (id: string, petData: any) =>
    api.put(`/pets/${id}/`, petData),
  
  deletePet: (id: string) =>
    api.delete(`/pets/${id}/`),
  
  submitPetRequest: (requestData: FormData) =>
    api.post('/pet/pet-request-form/', requestData),

  // Favorites
  getFavorites: () =>
    api.get('/pets/favourites/'),
  
  addToFavorites: (petId: string) =>
    api.post('/pets/favourites/', { pet_id: petId }),
  
  removeFromFavorites: (id: string) =>
    api.delete(`/pets/favourites/${id}/`),

  // Adoptions
  requestAdoption: (petId: string, message: string) =>
    api.post('/adoptions/', { pet_id: petId, message }),
  
  getAdoptionRequests: () =>
    api.get('/adoptions/'),

  // Reports
  reportFound: (petId: string, data: any) =>
    api.post('/report-found/', { pet_id: petId, ...data }),

  // Notifications
  getNotifications: () =>
    api.get('/notifications/'),
  
  markNotificationRead: (id: string) =>
    api.patch(`/notifications/${id}/`, { is_read: true }),
  
  clearAllNotifications: () =>
    api.delete('/notifications/'),

  // Profile
  updateProfile: (profileData: any) =>
    api.put('/profile/update/', profileData),
  
  deactivateAccount: () =>
    api.patch('/profile/deactivate/'),
  
  changePassword: (passwordData: any) =>
    api.post('/profile/change-password/', passwordData),

  // Feedback/Stories
  getFeedback: () =>
    api.get('/feedback/'),
  
  submitFeedback: (feedbackData: any) =>
    api.post('/feedback/', feedbackData),

  // Admin
  getAdminDashboard: () =>
    api.get('/admin/dashboard/'),
  
  getAdminNotifications: () =>
    api.get('/admin/notifications/'),
  
  getAdminUsers: () =>
    api.get('/admin/users/'),
  
  getAdminReports: () =>
    api.get('/admin/reports/'),
  
  updateUserStatus: (id: number, isActive: boolean) =>
    api.patch(`/admin/users/${id}/`, { is_active: isActive }),
  
  updatePetStatus: (id: string, status: string) =>
    api.patch(`/pets/${id}/`, { pet_status: status }),
  
  updateReportStatus: (id: number, status: string) =>
    api.put(`/admin/report-status/${id}/`, { status }),
}

// Export types
export interface ApiError {
  message: string
  status?: number
  data?: any
}

export interface ApiResponse<T = any> {
  data: T
  message?: string
  status: number
}

// Error handler utility
export const handleApiError = (error: any): string => {
  if (error.response?.data?.detail) {
    return error.response.data.detail
  }
  if (error.response?.data?.message) {
    return error.response.data.message
  }
  if (error.message) {
    return error.message
  }
  return 'An unexpected error occurred'
}

export default api
