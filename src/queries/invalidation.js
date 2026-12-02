// src/queries/invalidation.js
//
// Mutações em vistorias mexem também no status dos apartamentos e nos
// indicadores de /analytics. Centralizado para as telas não esquecerem nenhum.
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from './keys.js'

export function invalidateVisitData() {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.visits.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.apartments }),
    queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all }),
  ])
}

export function invalidateNonConformities() {
  return queryClient.invalidateQueries({ queryKey: queryKeys.nonConformities.all })
}
