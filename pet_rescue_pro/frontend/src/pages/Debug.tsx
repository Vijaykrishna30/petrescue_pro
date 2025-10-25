import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { FaBug, FaUser, FaKey, FaServer, FaPlay } from 'react-icons/fa'

import { apiHelpers } from '../lib/api'
import { useAuth } from '../context/auth'
import { STORAGE_KEYS } from '../utils/constants'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const Debug: React.FC = () => {
  const { user, loading } = useAuth()
  const [apiTest, setApiTest] = useState<string>('Not tested')
  const [tokenInfo, setTokenInfo] = useState<string>('')
  const [isTestingAPI, setIsTestingAPI] = useState(false)
  const [isTestingLogin, setIsTestingLogin] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
    const refresh = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
    setTokenInfo(`Access: ${token ? 'Present' : 'Missing'}, Refresh: ${refresh ? 'Present' : 'Missing'}`)
  }, [])

  const testAPI = async () => {
    try {
      setIsTestingAPI(true)
      setApiTest('Testing...')
      const response = await apiHelpers.getMyPets()
      setApiTest(`Success: ${JSON.stringify(response.data, null, 2)}`)
      toast.success('API test successful!')
    } catch (error: any) {
      const errorMsg = `Error: ${error?.response?.status} - ${error?.response?.data || error.message}`
      setApiTest(errorMsg)
      toast.error('API test failed!')
    } finally {
      setIsTestingAPI(false)
    }
  }

  const testLogin = async () => {
    try {
      setIsTestingLogin(true)
      const response = await apiHelpers.login({
        username: 'syambabu@gmail.com',
        password: 'password123'
      })
      
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.access)
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.refresh)
      
      toast.success('Login test successful!')
      window.location.reload()
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || error.message
      toast.error(`Login test failed: ${errorMsg}`)
    } finally {
      setIsTestingLogin(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 flex items-center">
            <FaBug className="w-8 h-8 text-primary-500 mr-3" />
            Debug Dashboard
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Debug information and testing tools for development
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Auth Information */}
          <Card>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                <FaUser className="w-5 h-5 text-primary-500 mr-2" />
                Authentication Status
              </h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Auth Loading:
                </h3>
                <code className="block p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono">
                  {loading ? 'true' : 'false'}
                </code>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  User Data:
                </h3>
                <code className="block p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono max-h-40 overflow-y-auto">
                  {user ? JSON.stringify(user, null, 2) : 'null'}
                </code>
              </div>
            </div>
          </Card>

          {/* Token Information */}
          <Card>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                <FaKey className="w-5 h-5 text-primary-500 mr-2" />
                Token Information
              </h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Token Status:
                </h3>
                <code className="block p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono">
                  {tokenInfo}
                </code>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FaPlay />}
                loading={isTestingLogin}
                onClick={testLogin}
                fullWidth
              >
                Test Login
              </Button>
            </div>
          </Card>

          {/* API Testing */}
          <Card className="lg:col-span-2">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                <FaServer className="w-5 h-5 text-primary-500 mr-2" />
                API Testing
              </h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    API Test Result:
                  </h3>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<FaPlay />}
                    loading={isTestingAPI}
                    onClick={testAPI}
                  >
                    Test API
                  </Button>
                </div>
                <code className="block p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono max-h-60 overflow-y-auto whitespace-pre-wrap">
                  {apiTest}
                </code>
              </div>
            </div>
          </Card>

          {/* Environment Information */}
          <Card className="lg:col-span-2">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Environment Information
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  API Base URL:
                </h3>
                <code className="block p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono">
                  {import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api'}
                </code>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Environment:
                </h3>
                <code className="block p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono">
                  {import.meta.env.MODE || 'development'}
                </code>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  User Agent:
                </h3>
                <code className="block p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono text-xs">
                  {navigator.userAgent}
                </code>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Local Storage Keys:
                </h3>
                <code className="block p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono">
                  {Object.keys(localStorage).join(', ') || 'None'}
                </code>
              </div>
            </div>
          </Card>
        </div>

        {/* Warning */}
        <div className="mt-8">
          <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <FaBug className="w-5 h-5 text-warning-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-warning-800 dark:text-warning-200">
                  Development Only
                </h3>
                <p className="text-sm text-warning-700 dark:text-warning-300 mt-1">
                  This debug page is for development purposes only and should not be accessible in production.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Debug