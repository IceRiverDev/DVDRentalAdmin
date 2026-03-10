import request from './request'

export const paymentApi = {
  list: (params) => request.get('/payments', { params }),
  get: (id) => request.get(`/payments/${id}`),
  summary: () => request.get('/payments/summary'),
  create: (data) => request.post('/payments', data),
  update: (id, data) => request.patch(`/payments/${id}`, data),
  remove: (id) => request.delete(`/payments/${id}`),
}
