// src/utils/status.js
//
// Fonte única dos status de vistoria (enum do back: NOT_STARTED, ONGOING,
// FINALIZED) e dos status de item (PENDING, OK, NOK).

export const VISIT_STATUS = {
  NOT_STARTED: 'Não iniciada',
  ONGOING: 'Em andamento',
  FINALIZED: 'Finalizada',
}

export const ITEM_STATUS = {
  PENDING: 'Não avaliado',
  OK: 'OK',
  NOK: 'NOK',
}

export function translateVisitStatus(status) {
  if (!status) return 'Desconhecido'
  return VISIT_STATUS[String(status).toUpperCase()] || status
}

export function translateItemStatus(status) {
  return ITEM_STATUS[status] || status
}

// Vistoria ainda não concluída: não iniciada ou em andamento.
export function isOpenVisitStatus(status) {
  const normalized = String(status || '').toUpperCase()
  return normalized === 'NOT_STARTED' || normalized === 'ONGOING'
}
