import request from './request'

export const rentalApi = {
  list: (params) => request.get('/rentals', { params }),
  get: (id) => request.get(`/rentals/${id}`),
  overdue: (params) => request.get('/rentals/overdue', { params }),
  create: (data) => request.post('/rentals', data),
  return: (id, data) => request.post(`/rentals/${id}/return`, data),
  remove: (id) => request.delete(`/rentals/${id}`),
}
