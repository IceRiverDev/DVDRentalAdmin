import request from './request'

export const filmApi = {
  list: (params) => request.get('/films', { params }),
  get: (id) => request.get(`/films/${id}`),
  create: (data) => request.post('/films', data),
  update: (id, data) => request.patch(`/films/${id}`, data),
  remove: (id) => request.delete(`/films/${id}`),
  addActor: (filmId, actorId) => request.post(`/films/${filmId}/actors/${actorId}`),
  removeActor: (filmId, actorId) => request.delete(`/films/${filmId}/actors/${actorId}`),
  addCategory: (filmId, categoryId) => request.post(`/films/${filmId}/categories/${categoryId}`),
}
