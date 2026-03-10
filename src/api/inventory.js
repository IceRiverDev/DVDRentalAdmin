import request from './request'

export const inventoryApi = {
  list: (params) => request.get('/inventory', { params }),
  get: (id) => request.get(`/inventory/${id}`),
  available: (params) => request.get('/inventory/available', { params }),
  create: (data) => request.post('/inventory', data),
  update: (id, data) => request.patch(`/inventory/${id}`, data),
  remove: (id) => request.delete(`/inventory/${id}`),
}
