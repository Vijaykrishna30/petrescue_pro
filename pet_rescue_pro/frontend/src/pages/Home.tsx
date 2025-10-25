import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { 
  FaPaw, 
  FaHeart, 
  FaHome, 
  FaUsers, 
  FaShieldAlt, 
  FaClock,
  FaSearch,
  FaMapMarkerAlt,
  FaFilter
} from 'react-icons/fa'

import { apiHelpers, handleApiError } from '../lib/api'
import { PET_STATUS, PET_TYPES } from '../utils/constants'
import { getStatusColor, getImageUrl } from '../utils/helpers'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Tabs from '../components/ui/Tabs'
import FormInput from '../components/ui/FormInput'
import Loading from '../components/Loading'
import { cn } from '../utils/cn'

interface Pet {
  id: number
  name: string
  pet_type: string
  breed: string
  age?: number
  color: string
  location: string
  pet_status: string
  image?: string
  created_on: string
}

interface FavouritePet {
  id: number
  pet: Pet
  created_on: string
}

const Home: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('')
  const [favorites, setFavorites] = useState<FavouritePet[]>([])
  const [favoritesLoading, setFavoritesLoading] = useState(false)

  useEffect(() => {
    fetchPets()
    fetchFavorites()
  }, [])

  const fetchPets = async () => {
    try {
      setLoading(true)
      const response = await apiHelpers.getPets()
      setPets(response.data)
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const fetchFavorites = async () => {
    try {
      setFavoritesLoading(true)
      const response = await apiHelpers.getFavorites()
      setFavorites(response.data)
    } catch (error) {
      // Silently fail for favorites - user might not be logged in
      console.log('Failed to fetch favorites:', error)
    } finally {
      setFavoritesLoading(false)
    }
  }

  const isFavorite = (petId: number) => {
    return favorites.some(fav => fav.pet.id === petId)
  }

  const toggleFavorite = async (pet: Pet) => {
    const favorite = favorites.find(fav => fav.pet.id === pet.id)
    
    try {
      if (favorite) {
        // Remove from favorites
        await apiHelpers.removeFromFavorites(favorite.id.toString())
        setFavorites(prev => prev.filter(fav => fav.id !== favorite.id))
        toast.success(`${pet.name} removed from favorites`)
      } else {
        // Add to favorites
        const response = await apiHelpers.addToFavorites(pet.id.toString())
        setFavorites(prev => [...prev, response.data])
        toast.success(`${pet.name} added to favorites`)
      }
    } catch (error) {
      const errorMessage = handleApiError(error)
      toast.error(errorMessage)
    }
  }

  const filteredPets = pets.filter(pet => {
    const matchesTab = activeTab === 'all' || pet.pet_status === activeTab
    const matchesSearch = !searchQuery || 
      pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = !selectedType || pet.pet_type === selectedType
    const matchesLocation = !selectedLocation || 
      pet.location.toLowerCase().includes(selectedLocation.toLowerCase())
    
    return matchesTab && matchesSearch && matchesType && matchesLocation
  })

  const stats = [
    { number: '500+', label: 'Pets Rescued' },
    { number: '1,200+', label: 'Happy Families' },
    { number: '50+', label: 'Active Volunteers' },
    { number: '24/7', label: 'Support Available' },
  ]

  const features = [
    {
      icon: FaHome,
      title: 'Report Lost Pets',
      description: 'Quickly report missing pets with photos, location, and detailed descriptions to help reunite families.',
    },
    {
      icon: FaHeart,
      title: 'Find Companions',
      description: 'Browse available pets for adoption and find your perfect furry companion through our matching system.',
    },
    {
      icon: FaUsers,
      title: 'Community Stories',
      description: 'Share and read heartwarming rescue stories from our community of pet lovers.',
      link: '/feedback'
    },
    {
      icon: FaShieldAlt,
      title: 'Safe & Secure',
      description: 'All pets are verified and our platform ensures safe, secure interactions between users.',
    },
    {
      icon: FaClock,
      title: 'Real-time Updates',
      description: 'Get instant notifications about pet sightings, adoption requests, and community updates.',
    },
    {
      icon: FaPaw,
      title: 'Medical Records',
      description: 'Keep track of vaccination records, medical history, and health information for all pets.',
    },
  ]

  const tabs = [
    { id: 'all', label: 'All Pets', content: null, count: pets.length },
    { id: 'lost', label: 'Lost', content: null, count: pets.filter(p => p.pet_status === 'lost').length },
    { id: 'found', label: 'Found', content: null, count: pets.filter(p => p.pet_status === 'found').length },
    { id: 'adopt', label: 'Adopt', content: null, count: pets.filter(p => p.pet_status === 'adopt').length },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-bg dark:hero-bg-dark py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="inline-flex items-center px-4 py-2 bg-primary-100 dark:bg-primary-900/20 rounded-full text-primary-700 dark:text-primary-300 text-sm font-medium">
                <FaPaw className="w-4 h-4 mr-2" />
                Pet Rescue Pro
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                <span className="gradient-text">Help Pets Find</span>
                <br />
                <span className="text-gray-900 dark:text-gray-100">Their Way Home</span>
              </h1>
              
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-lg">
                Connect lost pets with their families, find loving companions for adoption, 
                and build a stronger community of pet lovers.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<FaPaw />}
                  onClick={() => window.location.href = '/report-pet'}
                >
                  Report Lost Pet
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={<FaHeart />}
                  onClick={() => document.getElementById('pets-section')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Find Pets
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<FaUsers />}
                  onClick={() => window.location.href = '/register'}
                >
                  Join Community
                </Button>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative h-96 lg:h-[500px] bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-3xl overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-center"
                  >
                    <FaPaw className="w-24 h-24 text-primary-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-primary-700 dark:text-primary-300">
                      Pet Rescue Community
                    </h3>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-primary-100 text-sm md:text-base">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pets Section */}
      <section id="pets-section" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Find Your Perfect Companion
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Browse through our collection of pets looking for homes or help reunite lost pets with their families.
            </p>
          </motion.div>

          {/* Search and Filters */}
          <Card className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <FormInput
                placeholder="Search pets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<FaSearch />}
              />
              
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="form-input"
              >
                <option value="">All Types</option>
                {PET_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              
              <FormInput
                placeholder="Location..."
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                leftIcon={<FaMapMarkerAlt />}
              />
              
              <Button
                variant="outline"
                leftIcon={<FaFilter />}
                onClick={() => {
                  setSearchQuery('')
                  setSelectedType('')
                  setSelectedLocation('')
                }}
              >
                Clear Filters
              </Button>
            </div>
          </Card>

          {/* Tabs */}
          <Tabs
            tabs={tabs}
            defaultTab="all"
            onChange={setActiveTab}
            className="mb-8"
          />

          {/* Pets Grid */}
          {loading ? (
            <Loading message="Loading pets..." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPets.map((pet, index) => (
                <motion.div
                  key={pet.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card hover className="overflow-hidden">
                    {/* Pet Image */}
                    <div className="relative h-48 bg-gray-200 dark:bg-gray-700">
                      {pet.image ? (
                        <img
                          src={getImageUrl(pet.image)}
                          alt={pet.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FaPaw className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      <div className="absolute top-3 left-3">
                        <span className={cn(
                          'px-2 py-1 text-xs font-medium rounded-full border',
                          getStatusColor(pet.pet_status)
                        )}>
                          {pet.pet_status.toUpperCase()}
                        </span>
                      </div>

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleFavorite(pet)
                        }}
                        className="absolute top-3 right-3 p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 group"
                      >
                        <FaHeart 
                          className={cn(
                            'w-4 h-4 transition-colors duration-200',
                            isFavorite(pet.id) 
                              ? 'text-red-500' 
                              : 'text-gray-400 group-hover:text-red-400'
                          )}
                        />
                      </button>
                    </div>

                    {/* Pet Info */}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        {pet.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {pet.pet_type} • {pet.breed}
                        {pet.age && ` • ${pet.age} years old`}
                      </p>
                      
                      {pet.color && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <strong>Color:</strong> {pet.color}
                        </p>
                      )}
                      
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-4">
                        <FaMapMarkerAlt className="w-3 h-3 mr-1" />
                        <span className="truncate">{pet.location}</span>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1"
                          onClick={() => window.location.href = `/pet/${pet.id}`}
                        >
                          View Details
                        </Button>
                        <Button
                          variant={isFavorite(pet.id) ? "danger" : "outline"}
                          size="sm"
                          onClick={() => toggleFavorite(pet)}
                          className="px-3"
                        >
                          <FaHeart className={cn(
                            'w-4 h-4',
                            isFavorite(pet.id) ? 'text-white' : 'text-red-500'
                          )} />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {filteredPets.length === 0 && !loading && (
            <div className="text-center py-12">
              <FaPaw className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                No pets found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try adjusting your search criteria or check back later for new pets.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-100 dark:bg-gray-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              How We Help
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Our platform makes it easy to report lost pets, find loving homes, 
              and connect with fellow pet lovers in your community.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              const FeatureCard = (
                <Card hover className="text-center h-full">
                  <Icon className="w-12 h-12 text-primary-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </Card>
              )

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {feature.link ? (
                    <Link to={feature.link}>
                      {FeatureCard}
                    </Link>
                  ) : (
                    FeatureCard
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Ready to Make a Difference?
            </h2>
            <p className="text-xl text-primary-100 max-w-2xl mx-auto">
              Join our community of pet lovers and help create happy endings for pets and families.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="secondary"
                size="lg"
                onClick={() => window.location.href = '/register'}
              >
                Get Started Today
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-white hover:text-primary-600"
                onClick={() => window.location.href = '/feedback'}
              >
                Contact Us
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default Home
