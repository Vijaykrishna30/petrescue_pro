import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { toast } from 'react-toastify'
import { apiHelpers, handleApiError } from '../lib/api'
import { STORAGE_KEYS } from '../utils/constants'

export interface User {
  id: number
  username: string
  email: string
  role: string
  first_name?: string
  last_name?: string
  phone?: string
  address?: string
  created_on: string
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  register: (payload: any) => Promise<void>
  updateUser: (userData: Partial<User>) => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const isAuthenticated = !!user

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
      
      if (token) {
        try {
          const response = await apiHelpers.getUserDetails()
          setUser(response.data)
        } catch (error) {
          console.error('Failed to fetch user details:', error)
          // Clear invalid tokens
          localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
          localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
          setUser(null)
        }
      }
      
      setLoading(false)
    }

    initializeAuth()
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    try {
      setLoading(true)
      const response = await apiHelpers.login({ username, password })
      const { access, refresh } = response.data

      // Store tokens
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access)
      if (refresh) {
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh)
      }

      // Fetch user details
      const userResponse = await apiHelpers.getUserDetails()
      setUser(userResponse.data)

      toast.success('Welcome back!')
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    // Clear tokens
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
    
    // Clear user state
    setUser(null)
    
    toast.info('You have been logged out')
  }, [])

  const register = useCallback(async (payload: any) => {
    try {
      setLoading(true)
      
      // Ensure username matches email for login compatibility
      const registrationData = {
        ...payload,
        username: payload.username || payload.email,
      }

      const response = await apiHelpers.register(registrationData)
      const data = response.data

      // Check if registration returns tokens (auto-login)
      if (data.access || data.token) {
        const token = data.access || data.token
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token)
        
        if (data.refresh) {
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh)
        }

        // Fetch user details if not included
        if (data.user) {
          setUser(data.user)
        } else {
          try {
            const userResponse = await apiHelpers.getUserDetails()
            setUser(userResponse.data)
          } catch (error) {
            console.error('Failed to fetch user after registration:', error)
          }
        }

        toast.success('Registration successful! Welcome to PetRescue Pro!')
      } else {
        toast.success('Registration successful! Please log in.')
      }
    } catch (error: any) {
      // Handle password confirmation retry
      const errorData = error?.response?.data
      if (errorData && payload.password && !payload.password_confirm) {
        try {
          const retryPayload = { ...payload, password_confirm: payload.password }
          await register(retryPayload)
          return
        } catch (retryError) {
          const errorMessage = handleApiError(retryError)
          toast.error(errorMessage)
          throw retryError
        }
      }

      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const updateUser = useCallback((userData: Partial<User>) => {
    setUser(prevUser => prevUser ? { ...prevUser, ...userData } : null)
  }, [])

  const refreshUser = useCallback(async () => {
    if (!isAuthenticated) return

    try {
      const response = await apiHelpers.getUserDetails()
      setUser(response.data)
    } catch (error) {
      console.error('Failed to refresh user data:', error)
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    }
  }, [isAuthenticated])

  const value: AuthContextValue = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    register,
    updateUser,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
