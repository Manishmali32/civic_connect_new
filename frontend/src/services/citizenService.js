import api from './api.js'

export const getStats = () => api.get('/api/citizen/stats').then((r) => r.data)
export const listComplaints = () => api.get('/api/citizen/complaints').then((r) => r.data)
export const getComplaint = (id) => api.get(`/api/citizen/complaints/${id}`).then((r) => r.data)

/** values: { title, description, category, latitude, longitude, locationAddress, image? } */
export function submitComplaint(values) {
  const form = new FormData()
  form.append('title', values.title.trim())
  form.append('description', values.description.trim())
  form.append('category', values.category)
  form.append('latitude', String(values.latitude))
  form.append('longitude', String(values.longitude))
  if (values.locationAddress) form.append('locationAddress', values.locationAddress)
  if (values.image) form.append('image', values.image)
  // Axios sets the multipart boundary itself when given FormData.
  return api.post('/api/citizen/complaints', form).then((r) => r.data)
}

export const updateProfile = (payload) => api.put('/api/citizen/profile', payload).then((r) => r.data)

export const listNotifications = () => api.get('/api/citizen/notifications').then((r) => r.data)
export const getUnreadCount = () => api.get('/api/citizen/notifications/unread-count').then((r) => r.data.count)
export const markNotificationRead = (id) => api.post(`/api/citizen/notifications/${id}/read`)
export const markAllNotificationsRead = () => api.post('/api/citizen/notifications/read-all')
export const analyzeComplaint = (values) =>
  api.post('/api/ai/analyze-complaint', values).then((r) => r.data)