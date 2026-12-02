// src/services/users.js
import api from './api.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from '../queries/keys.js'

export async function getUsers() {
  const response = await api.get('/users')
  return response.data
}

export async function createUser(data) {
  const response = await api.post('/users', data)
  await queryClient.invalidateQueries({ queryKey: queryKeys.users })
  return response.data
}

export async function deleteUser(id) {
  const response = await api.delete(`/users/${id}`)
  await queryClient.invalidateQueries({ queryKey: queryKeys.users })
  return response.data
}
export async function updateUser(id, data) {
  const response = await api.patch(`/users/${id}`, data)
  await queryClient.invalidateQueries({ queryKey: queryKeys.users })
  await queryClient.invalidateQueries({ queryKey: queryKeys.me })
  return response.data
}
export async function resetUserPassword(id) {
  const response = await api.post(`/users/${id}/reset-password`)
  return response.data
}
