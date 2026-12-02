// src/lib/queryClient.js
//
// Instância única do QueryClient. Fica fora do componente porque os services
// precisam dela para invalidar queries depois de mutações, e o store de
// autenticação precisa limpá-la no logout / troca de empresa.
import { QueryClient } from '@tanstack/vue-query'

// Repete uma vez só falhas de rede ou 5xx; erro 4xx (400, 403, 404...) não muda na segunda tentativa.
function shouldRetry(failureCount, error) {
  const status = error?.response?.status
  if (status && status < 500) return false
  return failureCount < 1
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
  },
})
