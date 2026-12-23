import axios from 'axios'

/**
 * Single Axios instance for the whole app.
 *
 * - Auth is the existing Spring Security session (JSESSIONID cookie), so every
 *   request sends credentials.
 * - CSRF protection is ON in the backend. Spring writes an XSRF-TOKEN cookie
 *   and Axios copies it into the X-XSRF-TOKEN header on write requests.
 * - In development Vite proxies /api to Spring Boot, so baseURL stays empty
 *   (same origin). Set VITE_API_BASE_URL only for a cross-origin deployment.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  timeout: 20000,
  headers: { Accept: 'application/json' },
})

/** Error type every service call rejects with, regardless of what went wrong. */
export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function toApiError(error) {
  if (error.response) {
    const { status, data } = error.response
    const message =
      (data && typeof data === 'object' && data.message) ||
      (status === 401 && 'Please log in to continue.') ||
      (status === 403 && 'You do not have permission to do that.') ||
      (status === 404 && 'We could not find what you were looking for.') ||
      'Something went wrong. Please try again.'
    return new ApiError(message, { status, fieldErrors: (data && data.errors) || {} })
  }
  if (error.code === 'ECONNABORTED') {
    return new ApiError('The server took too long to respond. Please try again.')
  }
  return new ApiError('Cannot reach the server. Check your connection and try again.')
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    if (apiError.status === 401) {
      // The auth layer (added in Phase 3) listens for this and clears the session state.
      window.dispatchEvent(new CustomEvent('auth:unauthorized'))
    }
    return Promise.reject(apiError)
  },
)

export default api
