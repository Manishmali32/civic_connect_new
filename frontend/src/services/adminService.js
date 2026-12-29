import api from './api.js'

/** Drops empty filter values so they are not sent as empty query parameters. */
function clean(params = {}) {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
}

export const getStats = (days = 30) => api.get('/api/admin/stats', { params: { days } }).then((r) => r.data)
export const getDepartments = () => api.get('/api/admin/departments').then((r) => r.data)

/** params: { keyword, category, status, departmentId, page, size } -> { content, page, size, totalElements, totalPages } */
export const listComplaints = (params) =>
  api.get('/api/admin/complaints', { params: clean(params) }).then((r) => r.data)

/** params: { category, status, departmentId } -> marker list */
export const getMapPoints = (params) =>
  api.get('/api/admin/complaints/map', { params: clean(params) }).then((r) => r.data)

export const getComplaint = (id) => api.get(`/api/admin/complaints/${id}`).then((r) => r.data)
export const updateStatus = (id, status) =>
  api.patch(`/api/admin/complaints/${id}/status`, { status }).then((r) => r.data)
export const assignDepartment = (id, departmentId) =>
  api.patch(`/api/admin/complaints/${id}/department`, { departmentId }).then((r) => r.data)
export const deleteComplaint = (id) => api.delete(`/api/admin/complaints/${id}`)

export const getPendingHumanReviews = () =>
  api.get('/api/admin/human-review/pending').then((r) => r.data)

export const completeHumanReview = (id, review) =>
  api.put(`/api/admin/human-review/${id}/complete`, review).then((r) => r.data)

