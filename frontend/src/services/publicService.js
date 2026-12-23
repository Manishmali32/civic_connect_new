import api from './api.js'

/** GET /api/public/stats -> { totalComplaints, resolvedComplaints, inProgressComplaints } */
export async function getPublicStats() {
  const { data } = await api.get('/api/public/stats')
  return data
}
