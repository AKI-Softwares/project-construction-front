import api from './api.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from '../queries/keys.js'

export async function getRoles() {
  const response = await api.get('/roles')
  return response.data
}

// Alterar uma função muda o cargo exibido em usuários e no perfil logado.
async function invalidateRoleDependents() {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.roles }),
    queryClient.invalidateQueries({ queryKey: queryKeys.users }),
    queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  ])
}

export async function createRole(data) {
  const response = await api.post('/roles', data)
  await invalidateRoleDependents()
  return response.data
}

export async function updateRole(id, data) {
  const response = await api.patch(`/roles/${id}`, data)
  await invalidateRoleDependents()
  return response.data
}

export async function deleteRole(id) {
  const response = await api.delete(`/roles/${id}`)
  await invalidateRoleDependents()
  return response.data
}
