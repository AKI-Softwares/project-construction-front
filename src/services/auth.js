// src/services/auth.js
import api from './api.js'
import { cachedFetch } from '../utils/cache.js'

export async function login(email, password) {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

// Header chama me() a cada navegação (cada página monta o MainLayout);
// cache de 5 min. Limpo no logout/troca de token via clearCache().
export async function me() {
  return cachedFetch('auth:me', async () => {
    const response = await api.get('/auth/me')
    return response.data
  }, 300_000)
}

export async function forgotPassword(email) {
  const response = await api.post('/auth/forgot-password', { email })
  return response.data
}

export async function resetPassword(token, newPassword) {
  const response = await api.post('/auth/reset-password', { token, newPassword })
  return response.data
}

export async function changePassword(currentPassword, newPassword) {
  const response = await api.post('/auth/change-password', { currentPassword, newPassword })
  return response.data
}

export async function registerCompany(data) {
  const response = await api.post('/auth/register-company', data)
  return response.data
}
