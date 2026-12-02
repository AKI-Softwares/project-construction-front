import api from './api.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from '../queries/keys.js'

export async function getBuildings() {
  const response = await api.get('/buildings')
  return response.data
}

export async function getBuilding(id) {
  const response = await api.get(`/buildings/${id}`)
  return response.data
}

export async function createBuilding(data) {
  const response = await api.post('/buildings', data)
  await queryClient.invalidateQueries({ queryKey: queryKeys.buildings })
  return response.data
}

export async function updateBuilding(id, data) {
  const response = await api.patch(`/buildings/${id}`, data)
  await queryClient.invalidateQueries({ queryKey: queryKeys.buildings })
  return response.data
}

export async function deleteBuilding(id) {
  const response = await api.delete(`/buildings/${id}`)
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.buildings }),
    queryClient.invalidateQueries({ queryKey: queryKeys.apartments }),
  ])
  return response.data
}
