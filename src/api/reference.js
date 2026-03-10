import request from './request'

export const referenceApi = {
  categories: () => request.get('/categories'),
  createCategory: (data) => request.post('/categories', data),
  updateCategory: (id, data) => request.patch(`/categories/${id}`, data),
  deleteCategory: (id) => request.delete(`/categories/${id}`),

  languages: () => request.get('/languages'),
  createLanguage: (data) => request.post('/languages', data),
  updateLanguage: (id, data) => request.patch(`/languages/${id}`, data),

  countries: () => request.get('/countries'),
  cities: (params) => request.get('/cities', { params }),
  stores: () => request.get('/stores'),
  staff: () => request.get('/staff'),
}
