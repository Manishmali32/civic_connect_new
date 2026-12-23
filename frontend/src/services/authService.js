import api from './api.js'

/** Makes Spring write the XSRF-TOKEN cookie so the next POST carries a valid token. */
export async function ensureCsrf() {
  await api.get('/api/public/csrf')
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/api/auth/me')
  return data
}

/**
 * Spring Security's form-login filter listens on POST /api/auth/login and expects
 * form-encoded `email` + `password` (same parameter names as the old login form).
 * Success sets the JSESSIONID cookie; failure is a 401 with a JSON message.
 */
export async function login(email, password) {
  await ensureCsrf()
  const body = new URLSearchParams({ email, password })
  await api.post('/api/auth/login', body)
  return fetchCurrentUser()
}

export async function register(payload) {
  await ensureCsrf()
  const { data } = await api.post('/api/auth/register', payload)
  return data
}

export async function logout() {
  await api.post('/api/auth/logout')
}
