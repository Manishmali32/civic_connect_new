// These rules mirror the backend DTO validation so users get instant feedback;
// the server remains the source of truth and its field errors are shown too.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[0-9+\-\s]{7,20}$/

export function validateLogin({ email, password }) {
  const e = {}
  if (!email.trim()) e.email = 'Email is required'
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Please provide a valid email address'
  if (!password) e.password = 'Password is required'
  return e
}

export function validateRegister({ fullName, email, phoneNumber, password }) {
  const e = {}
  if (!fullName.trim()) e.fullName = 'Full name is required'
  else if (fullName.trim().length < 2 || fullName.trim().length > 100)
    e.fullName = 'Full name must be between 2 and 100 characters'
  if (!email.trim()) e.email = 'Email is required'
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Please provide a valid email address'
  if (!phoneNumber.trim()) e.phoneNumber = 'Phone number is required'
  else if (!PHONE_RE.test(phoneNumber)) e.phoneNumber = 'Please provide a valid phone number'
  if (!password) e.password = 'Password is required'
  else if (password.length < 6) e.password = 'Password must be at least 6 characters long'
  return e
}

export function validateProfile({ fullName, phoneNumber }) {
  const e = {}
  if (!fullName.trim()) e.fullName = 'Full name is required'
  else if (fullName.trim().length < 2 || fullName.trim().length > 100)
    e.fullName = 'Full name must be between 2 and 100 characters'
  if (!phoneNumber.trim()) e.phoneNumber = 'Phone number is required'
  else if (!PHONE_RE.test(phoneNumber)) e.phoneNumber = 'Please provide a valid phone number'
  return e
}

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export function validateComplaint({ title, description, category, latitude, longitude }) {
  const e = {}
  if (!title.trim()) e.title = 'Title is required'
  else if (title.trim().length < 5 || title.trim().length > 150)
    e.title = 'Title must be between 5 and 150 characters'
  if (!category) e.category = 'Please select a category'
  if (!description.trim()) e.description = 'Description is required'
  else if (description.trim().length < 10 || description.trim().length > 2000)
    e.description = 'Description must be between 10 and 2000 characters'
  if (latitude == null || longitude == null) e.location = 'Please select a location on the map'
  return e
}

export function validateImageFile(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Only JPG, PNG, GIF or WebP images are allowed.'
  if (file.size > MAX_IMAGE_BYTES) return 'The image is too large. Maximum allowed size is 5MB.'
  return null
}
