import request from './request'

export const customerApi = {
  list: (params) => request.get('/customers', { params }),
  get: (id) => request.get(`/customers/${id}`),
  rentals: (id, params) => request.get(`/customers/${id}/rentals`, { params }),
  create: (data) => request.post('/customers', data),
  update: (id, data) => request.patch(`/customers/${id}`, data),
  remove: (id) => request.delete(`/customers/${id}`),
}
