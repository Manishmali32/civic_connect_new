
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  timeout: 20000,
  headers: { Accept: 'application/json' },
})

export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {}, responseData = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    this.responseData = responseData
  }
}

function extractMessage(data) {
  if (!data) return null

  if (typeof data === 'string') {
    try {
      return extractMessage(JSON.parse(data))
    } catch {
      return data.trim() || null
    }
  }

  if (typeof data !== 'object') return null

  if (typeof data.detail === 'string' && data.detail.trim()) {
    return data.detail
  }

  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message
  }

  if (typeof data.errorDescription === 'string') {
    return data.errorDescription
  }

  if (typeof data.error === 'string' && data.error !== 'Bad Request') {
    return data.error
  }

  if (data.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join(', ')
  }

  return null
}

function toApiError(error) {
  if (error.response) {
    const { status, data } = error.response

    let message = extractMessage(data)

    if (!message) {
      if (status === 400) {
        message = 'Your complaint could not be accepted. Please check your details and try again.'
      } else if (status === 401) {
        message = 'Please log in to continue.'
      } else if (status === 403) {
        message = 'You do not have permission to perform this action.'
      } else if (status === 404) {
        message = 'The requested resource was not found.'
      } else if (status >= 500) {
        message = 'Server error. Please try again later.'
      } else {
        message = 'Something went wrong. Please try again.'
      }
    }

    return new ApiError(message, {
      status,
      fieldErrors: data?.errors || {},
      responseData: data,
    })
  }

  if (error.code === 'ECONNABORTED') {
    return new ApiError('The server took too long to respond. Please try again.')
  }

  return new ApiError('Cannot reach the server. Check your connection and try again.')
}

api.interceptors.response.use(
  response => response,
  error => {
    const apiError = toApiError(error)

    if (apiError.status === 401) {
      window.dispatchEvent(new CustomEvent('auth:unauthorized'))
    }

    return Promise.reject(apiError)
  }
)

export default api
