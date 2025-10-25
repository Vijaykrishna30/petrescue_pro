import * as yup from 'yup'
import { VALIDATION_MESSAGES, FILE_UPLOAD } from './constants'

// Auth Schemas
export const loginSchema = yup.object({
  email: yup
    .string()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.REQUIRED),
  password: yup
    .string()
    .min(6, VALIDATION_MESSAGES.PASSWORD_MIN)
    .required(VALIDATION_MESSAGES.REQUIRED),
})

export const registerSchema = yup.object({
  username: yup.string().optional(),
  email: yup
    .string()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.REQUIRED),
  password: yup
    .string()
    .min(6, VALIDATION_MESSAGES.PASSWORD_MIN)
    .required(VALIDATION_MESSAGES.REQUIRED),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], VALIDATION_MESSAGES.PASSWORD_MATCH)
    .required(VALIDATION_MESSAGES.REQUIRED),
  phone: yup.string().optional(),
  address: yup.string().optional(),
})

// Pet Schemas
export const petReportSchema = yup.object({
  // Step 1: Basic Info
  name: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  pet_type: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  breed: yup.string().optional(),
  age: yup.number().positive().integer().optional(),
  color: yup.string().optional(),
  pet_status: yup.string().oneOf(['lost', 'found', 'adopt']).required(VALIDATION_MESSAGES.REQUIRED),
  
  // Step 2: Location & Description
  location: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  description: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  report_location: yup.string().optional(),
  latitude: yup.number().optional(),
  longitude: yup.number().optional(),
  
  // Step 3: Health & Additional Info
  is_vaccinated: yup.boolean().default(false),
  vaccinations: yup.string().optional(),
  health_notes: yup.string().optional(),
  
  // Step 4: Images
  images: yup
    .array()
    .of(
      yup.mixed().test('fileSize', VALIDATION_MESSAGES.FILE_SIZE, (value: any) => {
        if (!value) return true
        return value.size <= FILE_UPLOAD.MAX_SIZE
      })
      .test('fileType', VALIDATION_MESSAGES.FILE_TYPE, (value: any) => {
        if (!value) return true
        return FILE_UPLOAD.ACCEPTED_TYPES.includes(value.type)
      })
    )
    .max(FILE_UPLOAD.MAX_FILES, `Maximum ${FILE_UPLOAD.MAX_FILES} images allowed`)
    .optional(),
})

export const petEditSchema = yup.object({
  name: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  pet_type: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  breed: yup.string().optional(),
  age: yup.number().positive().integer().optional(),
  color: yup.string().optional(),
  location: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  description: yup.string().optional(),
  is_vaccinated: yup.boolean().default(false),
  pet_status: yup.string().oneOf(['lost', 'found', 'adopt']).required(VALIDATION_MESSAGES.REQUIRED),
})

// Profile Schemas
export const profileUpdateSchema = yup.object({
  username: yup.string().optional(),
  email: yup
    .string()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.REQUIRED),
  phone: yup.string().optional(),
  address: yup.string().optional(),
  first_name: yup.string().optional(),
  last_name: yup.string().optional(),
})

export const changePasswordSchema = yup.object({
  currentPassword: yup
    .string()
    .required(VALIDATION_MESSAGES.REQUIRED),
  newPassword: yup
    .string()
    .min(6, VALIDATION_MESSAGES.PASSWORD_MIN)
    .required(VALIDATION_MESSAGES.REQUIRED),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], VALIDATION_MESSAGES.PASSWORD_MATCH)
    .required(VALIDATION_MESSAGES.REQUIRED),
})

// Feedback Schema
export const feedbackSchema = yup.object({
  subject: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  message: yup
    .string()
    .min(10, 'Message must be at least 10 characters')
    .required(VALIDATION_MESSAGES.REQUIRED),
})

// Search Schema
export const searchSchema = yup.object({
  query: yup.string().optional(),
  pet_type: yup.string().optional(),
  pet_status: yup.string().oneOf(['lost', 'found', 'adopt', '']).optional(),
  location: yup.string().optional(),
  breed: yup.string().optional(),
})

// Contact Schema
export const contactSchema = yup.object({
  name: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  email: yup
    .string()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.REQUIRED),
  subject: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  message: yup
    .string()
    .min(10, 'Message must be at least 10 characters')
    .required(VALIDATION_MESSAGES.REQUIRED),
})

// Adoption Request Schema
export const adoptionRequestSchema = yup.object({
  message: yup
    .string()
    .min(20, 'Please provide more details about why you want to adopt this pet')
    .required(VALIDATION_MESSAGES.REQUIRED),
  experience: yup.string().optional(),
  living_situation: yup.string().optional(),
  other_pets: yup.string().optional(),
})

// Report Found Schema
export const reportFoundSchema = yup.object({
  location: yup.string().required(VALIDATION_MESSAGES.REQUIRED),
  description: yup
    .string()
    .min(10, 'Please provide more details')
    .required(VALIDATION_MESSAGES.REQUIRED),
  contact_info: yup.string().optional(),
  found_date: yup.date().max(new Date(), 'Date cannot be in the future').optional(),
})

// Newsletter Schema
export const newsletterSchema = yup.object({
  email: yup
    .string()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.REQUIRED),
})

// Type definitions for form data
export type LoginFormData = yup.InferType<typeof loginSchema>
export type RegisterFormData = yup.InferType<typeof registerSchema>
export type PetReportFormData = yup.InferType<typeof petReportSchema>
export type PetEditFormData = yup.InferType<typeof petEditSchema>
export type ProfileUpdateFormData = yup.InferType<typeof profileUpdateSchema>
export type ChangePasswordFormData = yup.InferType<typeof changePasswordSchema>
export type FeedbackFormData = yup.InferType<typeof feedbackSchema>
export type SearchFormData = yup.InferType<typeof searchSchema>
export type ContactFormData = yup.InferType<typeof contactSchema>
export type AdoptionRequestFormData = yup.InferType<typeof adoptionRequestSchema>
export type ReportFoundFormData = yup.InferType<typeof reportFoundSchema>
export type NewsletterFormData = yup.InferType<typeof newsletterSchema>