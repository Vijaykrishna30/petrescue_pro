import React from 'react'
import { Link } from 'react-router-dom'
import { FaPaw, FaHeart, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa'

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 dark:bg-gray-900 text-gray-300 dark:text-gray-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-primary-500 rounded-lg text-white">
                <FaPaw className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white dark:text-gray-100">
                PetRescue<span className="text-secondary-500">Pro</span>
              </h3>
            </div>
            <p className="text-sm max-w-xs">
              Connecting lost pets with their families and helping animals find loving homes through our community-driven platform.
            </p>
            <div className="flex items-center space-x-3">
              <FaHeart className="w-4 h-4 text-red-400" />
              <span className="text-sm">Made with love for pets</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white dark:text-gray-100">
              Quick Links
            </h4>
            <div className="space-y-2">
              <Link
                to="/"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                Home
              </Link>
              <Link
                to="/my-pets"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                Find Pets
              </Link>
              <Link
                to="/report-pet"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                Report Lost Pet
              </Link>
              <Link
                to="/register"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                Join Community
              </Link>
            </div>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white dark:text-gray-100">
              Support
            </h4>
            <div className="space-y-2">
              <Link
                to="/feedback"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                Contact Us
              </Link>
              <Link
                to="/help"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                Help Center
              </Link>
              <Link
                to="/about"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                About Us
              </Link>
              <Link
                to="/privacy"
                className="block text-sm hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
              >
                Privacy Policy
              </Link>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white dark:text-gray-100">
              Get in Touch
            </h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FaEnvelope className="w-4 h-4 text-primary-400" />
                <span className="text-sm">support@petrescuepro.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaPhone className="w-4 h-4 text-primary-400" />
                <span className="text-sm">1-800-PET-HELP</span>
              </div>
              <div className="flex items-center space-x-3">
                <FaMapMarkerAlt className="w-4 h-4 text-primary-400" />
                <span className="text-sm">Available nationwide</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 dark:border-gray-600 my-8"></div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm">
            © {new Date().getFullYear()} PetRescue Pro. All rights reserved.
          </p>
          <div className="flex space-x-6 text-sm">
            <Link
              to="/terms"
              className="hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
            >
              Terms of Service
            </Link>
            <Link
              to="/privacy"
              className="hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
            >
              Privacy Policy
            </Link>
            <Link
              to="/cookies"
              className="hover:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
            >
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
