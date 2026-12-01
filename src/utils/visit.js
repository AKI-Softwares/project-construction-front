// src/utils/visit.js

// GET /visits/:id pode devolver três formatos. Normaliza todos para o que as
// telas e o VisitModal consomem: visit.items[] planos (com status,
// apartmentRoomService e visitItems), visit.apartment e visit.checklistId.
//
// - Atual: rooms[].items[] com serviceName, nonConformity, revisitPhotos e
//   revisitValidation (agrupado por cômodo).
// - checklist.items[] (apartamento aninhado em checklist.apartment).
// - items[] direto na raiz (compatibilidade).
export function normalizeVisit(raw) {
  if (raw.rooms) {
    raw.items = raw.rooms.flatMap((room) =>
      (room.items || []).map((item) => ({
        ...item,
        status: item.status || 'PENDING',
        apartmentRoomService: {
          apartmentRoom: { name: room.name },
          service: { name: item.serviceName },
        },
        visitItems: item.nonConformity ? [{ id: item.id, nonConformity: item.nonConformity }] : [],
      }))
    )
    raw.checklistId = raw.checklistId ?? raw.id
  } else if (raw.checklist) {
    raw.items = raw.checklist.items || []
    raw.checklistId = raw.checklist.id
  } else {
    raw.items = raw.items || []
    raw.checklistId = raw.id
  }

  raw.apartment = raw.checklist?.apartment || raw.apartment
  return raw
}
