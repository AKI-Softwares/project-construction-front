// src/services/users.js
import api from './api.js'
import { cachedFetch, invalidateCache } from '../utils/cache.js'

// Lista de usuários é pedida por várias telas (Dashboard, Vistorias,
// Re-inspeções, Equipe) — cache curto evita o refetch a cada navegação.
export async function getUsers() {
  return cachedFetch('users:list', async () => {
    const response = await api.get('/users')
    return response.data
  }, 60_000)
}

export async function createUser(data) {
  const response = await api.post('/users', data)
  invalidateCache('users:')
  return response.data
}

export async function deleteUser(id) {
  const response = await api.delete(`/users/${id}`)
  invalidateCache('users:')
  return response.data
}
export async function updateUser(id, data) {
  const response = await api.patch(`/users/${id}`, data)
  invalidateCache('users:')
  invalidateCache('auth:')
  return response.data
}
export async function resetUserPassword(id) {
  const response = await api.post(`/users/${id}/reset-password`)
  return response.data
}
