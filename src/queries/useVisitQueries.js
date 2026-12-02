// src/queries/useVisitQueries.js
import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getVisits, getReinspections, getVisit } from '../services/visits.js'
import { getNonConformities } from '../services/nonConformities.js'
import { getRevisitValidations } from '../services/revisitValidations.js'
import { normalizeVisit } from '../utils/visit.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from './keys.js'

// filters pode ser objeto, ref ou getter: o vue-query desembrulha a chave e
// refaz a busca quando o valor muda.
export function useVisitsQuery(filters = {}) {
  const query = useQuery({
    queryKey: queryKeys.visits.list(filters),
    queryFn: () => getVisits(toValue(filters)),
    staleTime: 15_000,
  })
  return { ...query, data: computed(() => query.data.value ?? []) }
}

export function useReinspectionsQuery(filters = {}) {
  const query = useQuery({
    queryKey: queryKeys.visits.reinspections(filters),
    queryFn: () => getReinspections(toValue(filters)),
    staleTime: 15_000,
  })
  return { ...query, data: computed(() => query.data.value ?? []) }
}

// Detalhe já normalizado (items planos, apartment e checklistId).
export function useVisitQuery(id) {
  const visitId = computed(() => toValue(id))
  return useQuery({
    queryKey: queryKeys.visits.detail(visitId),
    queryFn: async () => normalizeVisit(await getVisit(visitId.value)),
    enabled: computed(() => !!visitId.value),
  })
}

export function useNonConformitiesQuery(filters = {}, { enabled = true } = {}) {
  const query = useQuery({
    queryKey: queryKeys.nonConformities.list(filters),
    queryFn: () => getNonConformities(toValue(filters)),
    staleTime: 20_000,
    enabled,
  })
  return { ...query, data: computed(() => query.data.value ?? []) }
}

// Busca imperativa do detalhe (abrir modal ao clicar). Usa o mesmo cache de
// useVisitQuery: reabrir a mesma vistoria logo em seguida não refaz a requisição.
export function fetchVisitDetail(id) {
  return queryClient.fetchQuery({
    queryKey: queryKeys.visits.detail(id),
    queryFn: async () => normalizeVisit(await getVisit(id)),
    staleTime: 15_000,
  })
}

// retry: false — 403 (perfil sem acesso de admin) é esperado e não deve ser repetido.
export function useRevisitValidationsQuery() {
  const query = useQuery({
    queryKey: queryKeys.revisitValidations,
    queryFn: () => getRevisitValidations(),
    staleTime: 15_000,
    retry: false,
  })
  return { ...query, data: computed(() => query.data.value ?? []) }
}
