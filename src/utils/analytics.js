// src/utils/analytics.js

// Os endpoints de analytics respondem { period, dataSource, data }. As telas
// consomem só o conteúdo de `data`; respostas sem esse envelope passam direto.
export function unwrapAnalytics(payload) {
  return payload?.data ?? payload
}
