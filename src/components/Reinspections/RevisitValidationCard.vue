<template>
  <div :class="['review-card', `rc-${v.status.toLowerCase()}`]">
    <div class="review-head" @click="$emit('toggle')">
      <div class="review-head-main">
        <strong>{{ serviceName }}</strong>
        <span class="review-room"> · {{ roomName }}</span>
        <span class="review-apt" v-if="aptLabel"> · {{ aptLabel }}</span>
      </div>
      <div class="review-head-side">
        <span v-if="v.aiResult" class="review-conf">IA {{ confidence }}%</span>
        <span :class="['review-badge', `vb-${v.status.toLowerCase()}`]">{{ statusLabel }}</span>
        <router-link :to="`/visits/${v.visitItem?.visitId}`" class="review-link" @click.stop>Ver vistoria</router-link>
        <span class="review-chevron">{{ open ? '▲' : '▼' }}</span>
      </div>
    </div>

    <div v-if="open" class="review-body">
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
          ({{ confidence }}% de confiança)
          <span v-if="v.aiResult.reasoning"> — {{ v.aiResult.reasoning }}</span>
        </template>
        <template v-else-if="v.status === 'PENDING_AI'">
          <strong>IA:</strong> análise em andamento.
        </template>
        <template v-else>
          <strong>IA:</strong> sem laudo (a análise automática falhou).
        </template>
      </p>

      <p v-if="reviewedLine" class="review-decision">{{ reviewedLine }}</p>
      <p v-if="v.reviewNote" class="review-decision">Motivo: {{ v.reviewNote }}</p>

      <template v-if="canReopen">
        <div v-if="reopening" class="review-reopen-box">
          <p class="review-warn">
            A NC voltará a ficar aberta e o item voltará a NOK. A re-inspeção atual continua como registro;
            para reinspecionar, crie uma nova re-inspeção pela vistoria original.
          </p>
          <textarea v-model="note" maxlength="1000" placeholder="Motivo da reabertura (opcional)"></textarea>
        </div>
        <div class="review-actions">
          <template v-if="reopening">
            <button class="btn-cancel" :disabled="busy" @click="reopening = false">Cancelar</button>
            <button class="btn-reject" :disabled="busy" @click="$emit('reopen', note.trim())">
              {{ busy ? 'Salvando...' : 'Confirmar reabertura' }}
            </button>
          </template>
          <button v-else class="btn-reject" :disabled="busy" @click="startReopen">Reabrir NC</button>
        </div>
      </template>

      <template v-if="v.status === 'NEEDS_HUMAN'">
        <div v-if="rejecting" class="review-reject-box">
          <textarea v-model="note" maxlength="1000" placeholder="Motivo da reprovação (opcional)"></textarea>
        </div>
        <div class="review-actions">
          <template v-if="rejecting">
            <button class="btn-cancel" :disabled="busy" @click="rejecting = false">Cancelar</button>
            <button class="btn-reject" :disabled="busy" @click="$emit('reject', note.trim())">
              {{ busy ? 'Salvando...' : 'Confirmar reprovação' }}
            </button>
          </template>
          <template v-else>
            <button class="btn-reject" :disabled="busy" @click="startReject">Reprovar</button>
            <button class="btn-approve" :disabled="busy" @click="$emit('approve')">
              {{ busy ? 'Salvando...' : 'Aprovar correção' }}
            </button>
          </template>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  v: { type: Object, required: true },
  open: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
})
defineEmits(['toggle', 'approve', 'reject', 'reopen'])

const rejecting = ref(false)
const reopening = ref(false)
const note = ref('')
const canReopen = computed(() => ['AI_APPROVED', 'HUMAN_APPROVED'].includes(props.v.status))

const LABELS = {
  PENDING_AI: 'IA analisando',
  AI_APPROVED: 'Aprovada pela IA',
  NEEDS_HUMAN: 'Aguardando gestor',
  HUMAN_APPROVED: 'Aprovada pelo gestor',
  HUMAN_REJECTED: 'Reprovada pelo gestor',
}

const rs = computed(() => props.v.visitItem?.checklistItem?.apartmentRoomService)
const serviceName = computed(() => rs.value?.service?.name || 'Serviço')
const roomName = computed(() => rs.value?.apartmentRoom?.name || 'Cômodo')
const aptLabel = computed(() => (props.v.visitItem?.visitId ? `Vistoria #${props.v.visitItem.visitId}` : ''))
const statusLabel = computed(() => LABELS[props.v.status] || props.v.status)
const confidence = computed(() => Math.round((props.v.aiResult?.confidence ?? 0) * 100))

const reviewedLine = computed(() => {
  if (!props.v.reviewedAt || !['HUMAN_APPROVED', 'HUMAN_REJECTED'].includes(props.v.status)) return ''
  const when = new Date(props.v.reviewedAt).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
  return `${props.v.status === 'HUMAN_APPROVED' ? 'Aprovada' : 'Reprovada'} pelo gestor em ${when}.`
})

function startReject() {
  rejecting.value = true
  note.value = ''
}

function startReopen() {
  reopening.value = true
  note.value = ''
}
</script>

<style scoped>
.review-card { background: #fff; border: 1px solid #eee; border-left: 4px solid #cbd5e0; border-radius: 10px; margin-bottom: 10px; }
.rc-needs_human { border-left-color: #e8920c; border-color: #f0e2c4; }
.rc-ai_approved, .rc-human_approved { border-left-color: #00897b; }
.rc-human_rejected { border-left-color: #c0392b; }
.rc-pending_ai { border-left-color: #1976d2; }
.review-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 18px; cursor: pointer; }
.review-head-side { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.review-room, .review-apt { color: #888; }
.review-conf { font-size: 0.75rem; color: #555; font-weight: 600; }
.review-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.72rem; font-weight: 700; white-space: nowrap; }
.vb-needs_human { background: #fff3e0; color: #b8860b; }
.vb-ai_approved, .vb-human_approved { background: #e0faf6; color: #00897b; }
.vb-human_rejected { background: #fdecea; color: #c0392b; }
.vb-pending_ai { background: #e3f2fd; color: #1976d2; }
.review-link { font-size: 0.8rem; color: #00897b; font-weight: 600; text-decoration: none; }
.review-chevron { font-size: 0.7rem; color: #999; }
.review-body { padding: 0 18px 16px; }
.review-nc { margin: 0 0 8px; font-size: 0.85rem; color: #555; }
.review-photos { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 8px; }
.review-label { display: block; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #888; margin-bottom: 6px; }
.review-thumbs { display: flex; flex-wrap: wrap; gap: 8px; }
.review-thumb { width: 140px; height: 110px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; display: block; }
.review-empty { font-size: 0.82rem; color: #bbb; font-style: italic; }
.review-ai { margin: 12px 0 0; font-size: 0.85rem; color: #444; }
.review-decision { margin: 6px 0 0; font-size: 0.82rem; color: #666; }
.review-warn { margin: 10px 0 0; font-size: 0.82rem; color: #8a5a00; background: #fff8e6; border-radius: 8px; padding: 8px 10px; }
.review-reopen-box textarea,
.review-reject-box textarea { width: 100%; min-height: 70px; margin-top: 10px; padding: 10px; border: 1px solid #ddd; border-radius: 8px; font: inherit; box-sizing: border-box; }
.review-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 12px; }
.review-actions button { padding: 8px 18px; border-radius: 8px; border: none; font-weight: 700; font-size: 0.84rem; cursor: pointer; }
.review-actions button:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-approve { background: #00897b; color: #fff; }
.btn-reject { background: #fdecea; color: #c0392b; }
.btn-cancel { background: #eee; color: #555; }
@media (max-width: 720px) { .review-photos { grid-template-columns: 1fr; } .review-head { flex-direction: column; align-items: flex-start; } }
</style>
