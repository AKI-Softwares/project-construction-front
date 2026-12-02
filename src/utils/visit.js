// src/utils/visit.js
import { isOpenVisitStatus } from './status.js'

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

// GET /visits não traz apartmentId: o item vem com apartment { identifier, building { id } }.
// (buildingId, identifier) é único no back, então essa dupla identifica o apartamento.
export function getVisitsOfApartment(apartment, visits) {
  return visits.filter(
    (visit) => visit.apartment?.building?.id === apartment.buildingId
      && visit.apartment?.identifier === apartment.identifier
  )
}

// GET /apartments não retorna status. Deriva do ciclo de vistorias do apartamento:
// null = sem vistoria; NOT_STARTED/ONGOING = há vistoria em aberto; FINALIZED = só finalizadas.
export function getApartmentCycleStatus(apartment, visits) {
  const apartmentVisits = getVisitsOfApartment(apartment, visits)
  if (apartmentVisits.length === 0) return null
  const openVisit = apartmentVisits.find((visit) => isOpenVisitStatus(visit.status))
  return openVisit ? openVisit.status : 'FINALIZED'
}
