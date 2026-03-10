import request from './request'

export const actorApi = {
  list: (params) => request.get('/actors', { params }),
  get: (id) => request.get(`/actors/${id}`),
  films: (id) => request.get(`/actors/${id}/films`),
  create: (data) => request.post('/actors', data),
  update: (id, data) => request.patch(`/actors/${id}`, data),
  remove: (id) => request.delete(`/actors/${id}`),
}
