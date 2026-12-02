import api from './api.js'
import { mockApartments } from '../mocks/buildings.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from '../queries/keys.js'

// Criar/excluir apartamento muda a lista de apartamentos e os totais do empreendimento.
function invalidateApartments() {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.apartments }),
    queryClient.invalidateQueries({ queryKey: queryKeys.buildings }),
  ])
}

const USE_MOCK = false

export async function getApartments(buildingId) {
  if (USE_MOCK) return mockApartments
  const params = buildingId ? { buildingId } : {}
  const response = await api.get('/apartments', { params })
  return response.data
}

export async function getApartment(id) {
  if (USE_MOCK) return mockApartments.find(a => a.id === Number(id))
  const response = await api.get(`/apartments/${id}`)
  return response.data
}

export async function createApartment(data) {
  const response = await api.post('/apartments', data)
  // Sem await: o cadastro em lote chama isto dezenas de vezes e não deve esperar um refetch a cada apartamento
  invalidateApartments()
  return response.data
}

export async function deleteApartment(id) {
  const response = await api.delete(`/apartments/${id}`)
  await invalidateApartments()
  return response.data
}
