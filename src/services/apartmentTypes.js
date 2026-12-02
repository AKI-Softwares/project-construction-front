import api from './api.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from '../queries/keys.js'

// Tipos, cômodos e serviços dos cômodos vivem no mesmo recurso (GET /apartment-types).
function invalidateApartmentTypes() {
  return queryClient.invalidateQueries({ queryKey: queryKeys.apartmentTypes })
}

export async function getApartmentTypes() {
  const response = await api.get('/apartment-types')
  return response.data
}

export async function getApartmentType(id) {
  const response = await api.get(`/apartment-types/${id}`)
  return response.data
}

export async function createApartmentType(data) {
  const response = await api.post('/apartment-types', data)
  await invalidateApartmentTypes()
  return response.data
}

export async function updateApartmentType(id, data) {
  const response = await api.patch(`/apartment-types/${id}`, data)
  await invalidateApartmentTypes()
  return response.data
}

export async function deleteApartmentType(id) {
  const response = await api.delete(`/apartment-types/${id}`)
  await invalidateApartmentTypes()
  return response.data
}

export async function addRoom(typeId, name) {
  const response = await api.post(`/apartment-types/${typeId}/rooms`, { name })
  await invalidateApartmentTypes()
  return response.data
}

export async function deleteRoom(typeId, roomId) {
  const response = await api.delete(`/apartment-types/${typeId}/rooms/${roomId}`)
  await invalidateApartmentTypes()
  return response.data
}

export async function getRoomServices(typeId, roomId) {
  const response = await api.get(`/apartment-types/${typeId}/rooms/${roomId}/services`)
  return response.data
}

export async function addRoomService(typeId, roomId, serviceId) {
  const response = await api.post(`/apartment-types/${typeId}/rooms/${roomId}/services`, { serviceId })
  await invalidateApartmentTypes()
  return response.data
}

export async function deleteRoomService(typeId, roomId, serviceId) {
  const response = await api.delete(`/apartment-types/${typeId}/rooms/${roomId}/services/${serviceId}`)
  await invalidateApartmentTypes()
  return response.data
}
