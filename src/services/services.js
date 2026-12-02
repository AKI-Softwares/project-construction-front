import api from './api.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from '../queries/keys.js'

// Renomear/excluir um serviço muda também os serviços vinculados aos cômodos dos tipos de apartamento.
function invalidateServices() {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.services }),
    queryClient.invalidateQueries({ queryKey: queryKeys.apartmentTypes }),
  ])
}

export async function getServices(category) {
  const params = category ? { category } : {}
  const response = await api.get('/services', { params })
  return response.data
}

export async function createService(data) {
  const response = await api.post('/services', data)
  await invalidateServices()
  return response.data
}

export async function updateService(id, data) {
  const response = await api.patch(`/services/${id}`, data)
  await invalidateServices()
  return response.data
}

export async function deleteService(id) {
  const response = await api.delete(`/services/${id}`)
  await invalidateServices()
  return response.data
}
