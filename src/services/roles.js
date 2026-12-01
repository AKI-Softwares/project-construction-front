import api from './api.js'
import { cachedFetch, invalidateCache } from '../utils/cache.js'

// Funções (roles) mudam pouco e são pedidas por várias telas — cache curto.
export async function getRoles() {
  return cachedFetch('roles:list', async () => {
    const response = await api.get('/roles')
    return response.data
  }, 60_000)
}

// Alterar uma função muda o cargo exibido em usuários e no perfil logado.
function invalidateRoleDependents() {
  invalidateCache('roles:')
  invalidateCache('users:')
  invalidateCache('auth:')
}

export async function createRole(data) {
  const response = await api.post('/roles', data)
  invalidateRoleDependents()
  return response.data
}

export async function updateRole(id, data) {
  const response = await api.patch(`/roles/${id}`, data)
  invalidateRoleDependents()
  return response.data
}

export async function deleteRole(id) {
  const response = await api.delete(`/roles/${id}`)
  invalidateRoleDependents()
  return response.data
}
