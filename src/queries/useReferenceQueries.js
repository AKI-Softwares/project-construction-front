// src/queries/useReferenceQueries.js
//
// Dados de referência pedidos por várias telas (usuário logado, usuários,
// funções, empreendimentos). Compartilham o cache do QueryClient, então navegar
// entre telas não refaz as requisições enquanto os dados estiverem frescos.
import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { me } from '../services/auth.js'
import { getUsers } from '../services/users.js'
import { getRoles } from '../services/roles.js'
import { getBuildings, getBuilding } from '../services/buildings.js'
import { getPermissions } from '../services/permissions.js'
import { getApartments } from '../services/apartments.js'
import { getOverview, getQuality } from '../services/analytics.js'
import { queryKeys } from './keys.js'

// Listas nunca são undefined para as telas: enquanto carrega, é [].
function withListDefault(query) {
  return { ...query, data: computed(() => query.data.value ?? []) }
}

export function useMeQuery() {
  return useQuery({ queryKey: queryKeys.me, queryFn: me, staleTime: 300_000 })
}

export function useUsersQuery() {
  return withListDefault(useQuery({ queryKey: queryKeys.users, queryFn: getUsers, staleTime: 60_000 }))
}

export function useRolesQuery() {
  return withListDefault(useQuery({ queryKey: queryKeys.roles, queryFn: getRoles, staleTime: 60_000 }))
}

export function usePermissionsQuery() {
  return withListDefault(useQuery({ queryKey: queryKeys.permissions, queryFn: getPermissions, staleTime: 300_000 }))
}

export function useBuildingsQuery() {
  return withListDefault(useQuery({ queryKey: queryKeys.buildings, queryFn: getBuildings, staleTime: 120_000 }))
}

export function useBuildingQuery(id) {
  const buildingId = computed(() => toValue(id))
  return useQuery({
    queryKey: queryKeys.building(buildingId),
    queryFn: () => getBuilding(buildingId.value),
    enabled: computed(() => !!buildingId.value),
  })
}

// Apartamentos da empresa; com buildingId, só os daquele empreendimento (pode ser ref/getter,
// e enquanto estiver vazio a busca não dispara).
export function useApartmentsQuery(buildingId) {
  const scope = computed(() => (buildingId === undefined ? 'all' : toValue(buildingId)))
  return withListDefault(useQuery({
    queryKey: [...queryKeys.apartments, scope],
    queryFn: () => getApartments(buildingId === undefined ? undefined : toValue(buildingId)),
    enabled: computed(() => !!scope.value),
    staleTime: 30_000,
  }))
}

// /analytics exige admin da empresa: 403 é esperado para os demais perfis e
// não deve ser repetido (retry: false). Quem consome trata isError/ausência de dados.
export function useOverviewQuery() {
  return useQuery({ queryKey: queryKeys.analytics.overview, queryFn: () => getOverview(), retry: false, staleTime: 60_000 })
}

export function useQualityQuery() {
  return useQuery({ queryKey: queryKeys.analytics.quality, queryFn: () => getQuality(), retry: false, staleTime: 60_000 })
}
