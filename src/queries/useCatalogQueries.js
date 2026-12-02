// src/queries/useCatalogQueries.js
//
// Catálogo da empresa: serviços e tipos de apartamento (com cômodos).
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getServices } from '../services/services.js'
import { getApartmentTypes } from '../services/apartmentTypes.js'
import { queryKeys } from './keys.js'

export function useServicesQuery() {
  const query = useQuery({ queryKey: [...queryKeys.services, 'list'], queryFn: () => getServices(), staleTime: 60_000 })
  return { ...query, data: computed(() => query.data.value ?? []) }
}

export function useApartmentTypesQuery() {
  const query = useQuery({ queryKey: [...queryKeys.apartmentTypes, 'list'], queryFn: getApartmentTypes, staleTime: 60_000 })
  return { ...query, data: computed(() => query.data.value ?? []) }
}
