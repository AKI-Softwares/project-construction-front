// src/utils/errors.js

// Alguns erros do back chegam em inglês ("Building not found.",
// "Platform admin required."). Para 403 e 404 a mensagem é fixa em português;
// para os demais status usa a mensagem do back, com fallback local.
const STATUS_MESSAGES = {
  403: 'Você não tem permissão para realizar esta ação.',
  404: 'Registro não encontrado.',
}

export function getErrorMessage(error, fallback) {
  const status = error?.response?.status
  return STATUS_MESSAGES[status] || error?.response?.data?.message || fallback
}
