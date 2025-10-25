// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/token/',
  REGISTER: '/auth/register/',
  REFRESH: '/auth/token/refresh/',
  USER_DETAILS: '/user-details/',
  
  // Pets
  PETS: '/pets/',
  MY_PETS: '/pets/my/',
  PET_REQUEST: '/pet/pet-request-form/',
  PET_DETAILS: (id: string) => `/pet/${id}/details/`,
  
  // Favorites
  FAVORITES: '/pets/favourites/',
  REMOVE_FAVORITE: (id: string) => `/pets/favourites/${id}/`,
  
  // Adoptions
  ADOPTIONS: '/adoptions/',
  
  // Reports
  REPORT_FOUND: '/report-found/',
  
  // Notifications
  NOTIFICATIONS: '/notifications/',
  MARK_READ: (id: string) => `/notifications/${id}/`,
  CLEAR_ALL: '/notifications/',
  
  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard/',
  ADMIN_NOTIFICATIONS: '/admin/notifications/',
  
  // Feedback
  FEEDBACK: '/feedback/',
  
  // Profile
  PROFILE_UPDATE: '/profile/update/',
  PROFILE_DEACTIVATE: '/profile/deactivate/',
  CHANGE_PASSWORD: '/profile/change-password/',
} as const

// Pet Status
export const PET_STATUS = {
  LOST: 'lost',
  FOUND: 'found',
  ADOPT: 'adopt',
} as const

export const PET_STATUS_LABELS = {
  [PET_STATUS.LOST]: 'Lost',
  [PET_STATUS.FOUND]: 'Found',
  [PET_STATUS.ADOPT]: 'For Adoption',
} as const

// Pet Types
export const PET_TYPES = [
  'Dog',
  'Cat',
  'Bird',
  'Rabbit',
  'Hamster',
  'Fish',
  'Reptile',
  'Other',
] as const

// User Roles
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
} as const

// Local Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access',
  REFRESH_TOKEN: 'refresh',
  THEME: 'theme',
  USER_PREFERENCES: 'userPreferences',
} as const

// Theme
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
} as const

// Form Validation Messages
export const VALIDATION_MESSAGES = {
  REQUIRED: 'This field is required',
  EMAIL_INVALID: 'Please enter a valid email address',
  PASSWORD_MIN: 'Password must be at least 6 characters',
  PASSWORD_MATCH: 'Passwords do not match',
  PHONE_INVALID: 'Please enter a valid phone number',
  FILE_SIZE: 'File size must be less than 5MB',
  FILE_TYPE: 'Only image files are allowed',
} as const

// Animation Durations
export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
} as const

// Breakpoints (matching Tailwind)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const

// Map Configuration
export const MAP_CONFIG = {
  DEFAULT_CENTER: [40.7128, -74.0060] as [number, number], // New York
  DEFAULT_ZOOM: 13,
  MARKER_ICON_SIZE: [25, 41] as [number, number],
} as const

// Toast Configuration
export const TOAST_CONFIG = {
  POSITION: 'top-right' as const,
  AUTO_CLOSE: 5000,
  HIDE_PROGRESS_BAR: false,
  CLOSE_ON_CLICK: true,
  PAUSE_ON_HOVER: true,
  DRAGGABLE: true,
} as const

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  PAGE_SIZE_OPTIONS: [6, 12, 24, 48],
} as const

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ACCEPTED_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  MAX_FILES: 5,
} as const