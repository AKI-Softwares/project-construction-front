// src/queries/usePlatformQueries.js
//
// Telas de Super Admin (plataforma): empresas, templates de função, catálogo
// global e analytics da plataforma.
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import {
  getCompanies, getCompany, getRoleTemplates,
  getCatalogServices, getCatalogApartmentTypes,
  getPlatformOverview, getPlatformUsage, getPlatformGrowth,
} from '../services/platform.js'
import { queryKeys } from './keys.js'

function withListDefault(query) {
  return { ...query, data: computed(() => query.data.value ?? []) }
}

// status pode ser ref (filtro da tela): mudar o filtro troca a chave e refaz a busca.
export function useCompaniesQuery(status) {
  return withListDefault(useQuery({
    queryKey: queryKeys.platform.companiesList(status),
    queryFn: () => getCompanies(status.value),
  }))
}

export function useCompanyQuery(id) {
  return useQuery({ queryKey: queryKeys.platform.company(id), queryFn: () => getCompany(id) })
}

export function useRoleTemplatesQuery() {
  return withListDefault(useQuery({ queryKey: queryKeys.platform.roleTemplates, queryFn: getRoleTemplates }))
}

export function useCatalogServicesQuery() {
  return withListDefault(useQuery({ queryKey: queryKeys.platform.catalogServices, queryFn: getCatalogServices }))
}

export function useCatalogApartmentTypesQuery() {
  return withListDefault(useQuery({ queryKey: queryKeys.platform.catalogApartmentTypes, queryFn: getCatalogApartmentTypes }))
}

export function usePlatformOverviewQuery() {
  return useQuery({ queryKey: [...queryKeys.platform.analytics, 'overview'], queryFn: () => getPlatformOverview() })
}

export function usePlatformUsageQuery() {
  return withListDefault(useQuery({ queryKey: [...queryKeys.platform.analytics, 'usage'], queryFn: () => getPlatformUsage() }))
}

export function usePlatformGrowthQuery() {
  return withListDefault(useQuery({ queryKey: [...queryKeys.platform.analytics, 'growth'], queryFn: getPlatformGrowth }))
}
