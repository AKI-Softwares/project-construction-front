// src/queries/keys.js
//
// Chaves de query em um só lugar. invalidateQueries({ queryKey }) casa por
// prefixo: invalidar queryKeys.visits.all também invalida listas, re-inspeções
// e detalhes de vistoria.
export const queryKeys = {
  me: ['me'],
  users: ['users'],
  roles: ['roles'],
  permissions: ['permissions'],
  apartments: ['apartments'],
  services: ['services'],
  apartmentTypes: ['apartmentTypes'],
  apartmentType: (id) => ['apartmentTypes', 'detail', id],
  platform: {
    companies: ['platform', 'companies'],
    companiesList: (status) => ['platform', 'companies', 'list', status],
    company: (id) => ['platform', 'companies', 'detail', id],
    roleTemplates: ['platform', 'roleTemplates'],
    catalogServices: ['platform', 'catalog', 'services'],
    catalogApartmentTypes: ['platform', 'catalog', 'apartmentTypes'],
    analytics: ['platform', 'analytics'],
  },
  analytics: {
    all: ['analytics'],
    overview: ['analytics', 'overview'],
    quality: ['analytics', 'quality'],
  },
  buildings: ['buildings'],
  building: (id) => ['buildings', 'detail', id],
  visits: {
    all: ['visits'],
    list: (filters) => ['visits', 'list', filters],
    reinspections: (filters) => ['visits', 'reinspections', filters],
    detail: (id) => ['visits', 'detail', id],
  },
  revisitValidations: ['revisitValidations'],
  nonConformities: {
    all: ['nonConformities'],
    list: (filters) => ['nonConformities', 'list', filters],
  },
}
