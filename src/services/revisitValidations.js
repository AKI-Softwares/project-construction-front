import api from './api.js'
import { queryClient } from '../lib/queryClient.js'
import { queryKeys } from '../queries/keys.js'
import { invalidateVisitData, invalidateNonConformities } from '../queries/invalidation.js'

// Toda decisão sobre uma validação muda a vistoria (status do item) e a própria lista de validações.
function invalidateAfterDecision() {
  return Promise.all([
    invalidateVisitData(),
    queryClient.invalidateQueries({ queryKey: queryKeys.revisitValidations }),
  ])
}

// Validações de fotos de revisita (re-inspeção). status aceito pelo back:
// PENDING_AI | AI_APPROVED | NEEDS_HUMAN | HUMAN_APPROVED | HUMAN_REJECTED.
// Requer perfil admin da empresa (requireCompanyAdmin no back).
export async function getRevisitValidations(status) {
  const response = await api.get('/revisit-validations', {
    params: status ? { status } : {},
    silentErrors: true,
  })
  return response.data
}

// Só aceita validações em NEEDS_HUMAN (409 caso contrário). 204 sem corpo.
export async function approveRevisitValidation(id) {
  await api.patch(`/revisit-validations/${id}/approve`)
  await invalidateAfterDecision()
}

// Reabre uma validação já aprovada (pela IA ou pelo gestor): a NC volta a ficar
// aberta e o item volta a NOK. Só aceita AI_APPROVED/HUMAN_APPROVED (409 caso
// contrário). note é opcional (até 1000 caracteres).
export async function reopenRevisitValidation(id, note) {
  const body = note ? { note } : undefined
  await api.patch(`/revisit-validations/${id}/reopen`, body)
  await invalidateAfterDecision()
  await invalidateNonConformities()
}

// note é opcional (até 1000 caracteres).
export async function rejectRevisitValidation(id, note) {
  const body = note ? { note } : undefined
  await api.patch(`/revisit-validations/${id}/reject`, body)
  await invalidateAfterDecision()
}
