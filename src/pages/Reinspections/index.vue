<template>
  <MainLayout titulo="Re-inspeções">

    <div class="filters-row no-print">
      <div class="control-group">
        <label>Empreendimento</label>
        <select v-model="selectedBuildingId" @change="loadReinspections">
          <option value="">Todos</option>
          <option v-for="b in buildings" :key="b.id" :value="b.id">{{ b.name }}</option>
        </select>
      </div>

      <div class="control-group">
        <label>Status</label>
        <select v-model="selectedStatus" @change="loadReinspections">
          <option value="">Todos</option>
          <option value="NOT_STARTED">Não Iniciada</option>
          <option value="ONGOING">Em andamento</option>
          <option value="FINALIZED">Finalizada</option>
        </select>
      </div>

      <div class="control-group">
        <label>Inspetor</label>
        <select v-model="selectedInspectorId" @change="loadReinspections">
          <option value="">Todos</option>
          <option v-for="u in inspectorCandidates" :key="u.id" :value="u.id">{{ u.name }}</option>
        </select>
      </div>

      <div class="control-group">
        <label>De</label>
        <input type="date" v-model="dateFrom" @change="loadReinspections" />
      </div>

      <div class="control-group">
        <label>Até</label>
        <input type="date" v-model="dateTo" @change="loadReinspections" />
      </div>
    </div>

    <!-- Validações de revisita aguardando revisão do gestor -->
    <section v-if="pendingValidations.length || reviewError" class="review-section">
      <h3 class="review-title">
        Fotos aguardando validação
        <span class="review-count">{{ pendingValidations.length }}</span>
      </h3>
      <div v-if="reviewError" class="state error">{{ reviewError }}</div>

      <div v-for="v in pendingValidations" :key="v.id" class="review-card">
        <div class="review-head">
          <div>
            <strong>{{ v.visitItem?.checklistItem?.apartmentRoomService?.service?.name || 'Serviço' }}</strong>
            <span class="review-room"> · {{ v.visitItem?.checklistItem?.apartmentRoomService?.apartmentRoom?.name || 'Cômodo' }}</span>
          </div>
          <router-link :to="`/visits/${v.visitItem?.visitId}`" class="review-link">Ver vistoria</router-link>
        </div>

        <p v-if="v.nonConformity?.description" class="review-nc">NC: {{ v.nonConformity.description }}</p>

        <div class="review-photos">
          <div class="review-col">
            <span class="review-label">Antes (NC)</span>
            <div class="review-thumbs">
              <a v-for="p in v.nonConformity?.photos || []" :key="p.id" :href="p.url" target="_blank" rel="noopener">
                <img :src="p.url" alt="Foto antes" class="review-thumb" loading="lazy" />
              </a>
              <span v-if="!v.nonConformity?.photos?.length" class="review-empty">Sem fotos</span>
            </div>
          </div>
          <div class="review-col">
            <span class="review-label">Depois (revisita)</span>
            <div class="review-thumbs">
              <a v-for="p in v.visitItem?.revisitPhotos || []" :key="p.id" :href="p.url" target="_blank" rel="noopener">
                <img :src="p.url" alt="Foto depois" class="review-thumb" loading="lazy" />
              </a>
              <span v-if="!v.visitItem?.revisitPhotos?.length" class="review-empty">Sem fotos</span>
            </div>
          </div>
        </div>

        <p class="review-ai">
          <template v-if="v.aiResult">
            <strong>IA:</strong>
            {{ v.aiResult.resolved ? 'indica corrigido' : 'indica NÃO corrigido' }}
            ({{ Math.round((v.aiResult.confidence ?? 0) * 100) }}% de confiança)
            <span v-if="v.aiResult.reasoning"> — {{ v.aiResult.reasoning }}</span>
          </template>
          <template v-else>
            <strong>IA:</strong> sem laudo (a análise automática falhou). Avalie as fotos manualmente.
          </template>
        </p>

        <div v-if="rejectingId === v.id" class="review-reject-box">
          <textarea v-model="rejectNote" maxlength="1000" placeholder="Motivo da reprovação (opcional)"></textarea>
        </div>

        <div class="review-actions">
          <template v-if="rejectingId === v.id">
            <button class="btn-cancel" :disabled="reviewingId === v.id" @click="rejectingId = null">Cancelar</button>
            <button class="btn-reject" :disabled="reviewingId === v.id" @click="reject(v)">
              {{ reviewingId === v.id ? 'Salvando...' : 'Confirmar reprovação' }}
            </button>
          </template>
          <template v-else>
            <button class="btn-reject" :disabled="reviewingId === v.id" @click="startReject(v)">Reprovar</button>
            <button class="btn-approve" :disabled="reviewingId === v.id" @click="approve(v)">
              {{ reviewingId === v.id ? 'Salvando...' : 'Aprovar correção' }}
            </button>
          </template>
        </div>
      </div>
    </section>

    <div v-if="loading" class="state">Carregando...</div>
    <div v-if="loadError" class="state error">{{ loadError }}</div>
    <div v-if="assignError" class="state error">{{ assignError }}</div>

    <div v-if="!loading && !loadError">
      <div class="table-header">
        <span>Empreendimento</span>
        <span>Apartamento</span>
        <span>Bloco / Andar</span>
        <span>Status</span>
        <span>Agendada para</span>
        <span>Criada em</span>
        <span>Inspetor</span>
      </div>

      <div v-for="visit in reinspections" :key="visit.id" class="table-row">
        <span class="building-name">{{ visit.apartment?.building?.name || '—' }}</span>
        <span>{{ visit.apartment?.identifier || '—' }}</span>
        <span>{{ formatBlockFloor(visit.apartment) }}</span>
        <span>
          <span :class="['row-badge', `badge-${visit.status?.toLowerCase()}`]">
            {{ translateStatus(visit.status) }}
          </span>
        </span>
        <span>
          <span v-if="visit.scheduledFor" :class="{ 'overdue': isOverdue(visit) }">
            {{ formatDate(visit.scheduledFor) }}
            <span v-if="isOverdue(visit)" class="overdue-tag">Atrasada</span>
          </span>
          <span v-else class="no-date">Sem data definida</span>
        </span>
        <span class="created-at">{{ formatDate(visit.createdAt) }}</span>

        <div class="reassign-inline">
          <select
            :value="visit.inspectorId || ''"
            :disabled="visit.status === 'FINALIZED'"
            :title="visit.status === 'FINALIZED' ? 'Vistoria finalizada — inspetor não pode mais ser trocado' : ''"
            @change="assignReinspection(visit, $event.target.value)"
          >
            <option value="">Selecionar...</option>
            <option v-for="u in inspectorCandidates" :key="u.id" :value="u.id">{{ u.name }}</option>
          </select>
        </div>
      </div>

      <div v-if="reinspections.length === 0" class="state">
        Nenhuma re-inspeção encontrada para os filtros selecionados.
      </div>
    </div>

  </MainLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import MainLayout from '../../components/Layout/MainLayout.vue'
import { getReinspections, assignInspectorToVisit } from '../../services/visits.js'
import { getUsers } from '../../services/users.js'
import { getRoles } from '../../services/roles.js'
import { getBuildings } from '../../services/buildings.js'
import { filterUsersByPermission } from '../../utils/permissions.js'
import {
  getRevisitValidations,
  approveRevisitValidation,
  rejectRevisitValidation,
} from '../../services/revisitValidations.js'

// Validações de revisita aguardando revisão humana (NEEDS_HUMAN)
const pendingValidations = ref([])
const reviewError = ref('')
const reviewingId = ref(null)
const rejectingId = ref(null)
const rejectNote = ref('')

async function loadPendingValidations() {
  try {
    pendingValidations.value = await getRevisitValidations('NEEDS_HUMAN')
  } catch (e) {
    // 403 = perfil sem acesso de admin: esconde a seção sem poluir a tela
    if (e.response?.status !== 403) {
      reviewError.value = e.response?.data?.message || 'Erro ao carregar validações de fotos.'
    }
  }
}

async function runReview(v, action) {
  reviewingId.value = v.id
  reviewError.value = ''
  try {
    await action()
    pendingValidations.value = pendingValidations.value.filter((x) => x.id !== v.id)
    rejectingId.value = null
    rejectNote.value = ''
    loadReinspections()
  } catch (e) {
    reviewError.value = e.response?.status === 409
      ? 'Esta validação já foi tratada. Atualizando a lista.'
      : e.response?.data?.message || 'Erro ao salvar a revisão.'
    if (e.response?.status === 409) loadPendingValidations()
  } finally {
    reviewingId.value = null
  }
}

const approve = (v) => runReview(v, () => approveRevisitValidation(v.id))
const reject = (v) => runReview(v, () => rejectRevisitValidation(v.id, rejectNote.value.trim()))

function startReject(v) {
  rejectingId.value = v.id
  rejectNote.value = ''
}

const reinspections = ref([])
const users = ref([])
const roles = ref([])
const buildings = ref([])

const loading = ref(true)
const loadError = ref('')
const assignError = ref('')

const selectedBuildingId = ref('')
const selectedStatus = ref('')
const selectedInspectorId = ref('')
const dateFrom = ref('')
const dateTo = ref('')

// Só usuários cujo cargo tem a permissão 'visits:perform' podem ser
// designados como inspetor (mesma regra validada pelo back no PATCH).
const inspectorCandidates = computed(() =>
  filterUsersByPermission(users.value, roles.value, 'visits:perform')
)

function translateStatus(status) {
  const map = { NOT_STARTED: 'Não Iniciada', ONGOING: 'Em andamento', FINALIZED: 'Finalizada' }
  return map[status] || status
}

function formatBlockFloor(apt) {
  if (!apt) return '—'
  const parts = []
  if (apt.block) parts.push(`Bloco ${apt.block}`)
  if (apt.floor) parts.push(`${apt.floor}º andar`)
  return parts.length ? parts.join(' · ') : '—'
}

function formatDate(date) {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

function isOverdue(visit) {
  if (!visit.scheduledFor || visit.status === 'FINALIZED') return false
  return new Date(visit.scheduledFor) < new Date()
}

function buildFilters() {
  const filters = {}
  if (selectedBuildingId.value) filters.buildingId = Number(selectedBuildingId.value)
  if (selectedStatus.value) filters.status = selectedStatus.value
  if (selectedInspectorId.value) filters.inspectorId = Number(selectedInspectorId.value)
  if (dateFrom.value) filters.from = dateFrom.value
  if (dateTo.value) filters.to = dateTo.value
  return filters
}

async function loadReinspections() {
  loading.value = true
  loadError.value = ''
  try {
    reinspections.value = await getReinspections(buildFilters())
  } catch (e) {
    loadError.value = e.response?.data?.message || 'Erro ao carregar re-inspeções.'
  } finally {
    loading.value = false
  }
}

async function assignReinspection(visit, userId) {
  if (!userId) return
  if (visit.status === 'FINALIZED') return
  assignError.value = ''
  try {
    await assignInspectorToVisit(visit.id, Number(userId))
    visit.inspectorId = Number(userId)
  } catch (e) {
    const status = e.response?.status
    if (status === 422) {
      assignError.value = 'Este usuário não possui a permissão para realizar vistorias.'
    } else if (status === 400) {
      assignError.value = 'Esta vistoria já está finalizada e não pode ser reatribuída.'
    } else {
      assignError.value = e.response?.data?.message || 'Erro ao atribuir inspetor.'
    }
    console.error('Erro ao atribuir inspetor:', e)
  }
}

onMounted(async () => {
  loadPendingValidations()
  try {
    const [reinsps, listaUsers, listaRoles, listaBuildings] = await Promise.all([
      getReinspections(),
      getUsers(),
      getRoles(),
      getBuildings(),
    ])
    reinspections.value = reinsps
    users.value = listaUsers
    roles.value = listaRoles
    buildings.value = listaBuildings
  } catch (e) {
    loadError.value = e.response?.data?.message || 'Erro ao carregar dados de re-inspeção.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.filters-row { display: flex; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
.control-group { display: flex; flex-direction: column; gap: 6px; }
.control-group label { font-size: 0.78rem; font-weight: 600; color: #666; text-transform: uppercase; }
.control-group select,
.control-group input[type="date"] { padding: 10px 14px; border-radius: 8px; border: 1px solid #ddd; background: #f9f9f9; font-size: 0.88rem; color: #333; outline: none; min-width: 160px; }

.state { text-align: center; padding: 40px; color: #888; }
.error { color: red; }
.table-header { display: grid; grid-template-columns: 1.8fr 1fr 1.3fr 1.1fr 1.4fr 1.1fr 1.6fr; padding: 10px 20px; font-size: 0.8rem; font-weight: 700; color: #888; border-bottom: 2px solid #eee; margin-bottom: 4px; }
.table-row { display: grid; grid-template-columns: 1.8fr 1fr 1.3fr 1.1fr 1.4fr 1.1fr 1.6fr; padding: 14px 20px; font-size: 0.88rem; color: #333; border-bottom: 1px solid #f5f5f5; align-items: center; background: #fff; border-radius: 8px; margin-bottom: 4px; }
.building-name { font-weight: 600; color: #1a1a2e; }
.created-at { color: #888; font-size: 0.82rem; }
.no-date { color: #bbb; font-style: italic; }
.overdue { color: #c0392b; font-weight: 600; }
.overdue-tag { background: #fff3f0; color: #c0392b; font-size: 0.7rem; padding: 2px 8px; border-radius: 12px; margin-left: 6px; font-weight: 700; }

.row-badge { padding: 4px 12px; border-radius: 20px; font-size: 0.76rem; font-weight: 700; white-space: nowrap; }
.badge-not_started { background: #fff3e0; color: #b8860b; }
.badge-ongoing { background: #e3f2fd; color: #1976d2; }
.badge-finalized { background: #e0faf6; color: #00897b; }

.reassign-inline select {
  width: 100%;
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid #ccc;
  background: #f9f9f9;
  font-size: 0.82rem;
  color: #333;
  cursor: pointer;
  outline: none;
}
.reassign-inline select:disabled { background: #f0f0f0; color: #aaa; cursor: not-allowed; }

.review-section { margin-bottom: 28px; }
.review-title { font-size: 1rem; color: #1a1a2e; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
.review-count { background: #fff3e0; color: #b8860b; font-size: 0.75rem; font-weight: 700; padding: 2px 10px; border-radius: 12px; }
.review-card { background: #fff; border: 1px solid #f0e2c4; border-left: 4px solid #e8920c; border-radius: 10px; padding: 16px 20px; margin-bottom: 12px; }
.review-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.review-room { color: #888; }
.review-link { font-size: 0.82rem; color: #00897b; font-weight: 600; text-decoration: none; }
.review-nc { margin: 8px 0 0; font-size: 0.85rem; color: #555; }
.review-photos { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 12px; }
.review-label { display: block; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #888; margin-bottom: 6px; }
.review-thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
.review-thumb { width: 140px; height: 110px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; display: block; }
.review-empty { font-size: 0.82rem; color: #bbb; font-style: italic; }
.review-ai { margin: 12px 0 0; font-size: 0.85rem; color: #444; }
.review-reject-box textarea { width: 100%; min-height: 70px; margin-top: 10px; padding: 10px; border: 1px solid #ddd; border-radius: 8px; font: inherit; box-sizing: border-box; }
.review-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 12px; }
.review-actions button { padding: 8px 18px; border-radius: 8px; border: none; font-weight: 700; font-size: 0.84rem; cursor: pointer; }
.review-actions button:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-approve { background: #00897b; color: #fff; }
.btn-reject { background: #fdecea; color: #c0392b; }
.btn-cancel { background: #eee; color: #555; }
@media (max-width: 720px) { .review-photos { grid-template-columns: 1fr; } }
</style>
