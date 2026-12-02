<template>
  <div class="header">
    <div class="header-left">
      <button class="hamburger-btn" @click="$emit('toggle-menu')" aria-label="Abrir menu">
        <FontAwesomeIcon :icon="['fas', 'bars']" />
      </button>
      <img 
        src="../../assets/logo_check_hotizontal.png" 
        alt="CheckObra Logo" 
        class="header-logo" 
      />
      <h1 class="titulo">{{ titulo }}</h1>
    </div>

    <div class="perfil">
      <div class="perfil-info">
        <span class="perfil-nome">{{ user.name || '...' }}</span>
        <span class="perfil-cargo">{{ user.role?.name || '...' }}</span>
      </div>
      <div class="perfil-avatar">{{ initials }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useMeQuery } from '../../queries/useReferenceQueries.js'

defineProps({
  titulo: { type: String, default: 'Dashboard' }
})
defineEmits(['toggle-menu'])

const { data: profile, isError } = useMeQuery()

// Se /auth/me falhar, cai para os dados do próprio token.
const tokenFallback = computed(() => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return null
    const payload = JSON.parse(atob(token.split('.')[1]))
    return { name: payload.name || 'Usuário', role: { name: payload.role || '' } }
  } catch {
    return null
  }
})

const user = computed(() => profile.value ?? (isError.value ? tokenFallback.value : null) ?? { name: '', role: null })

const initials = computed(() => {
  if (!user.value.name) return '?'
  return user.value.name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()
})
</script>

<style scoped>
.header {
  height: 60px;
  background-color: #0b1120;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  box-sizing: border-box;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.hamburger-btn {
  display: none;
  background: none;
  border: none;
  color: #fff;
  font-size: 1.3rem;
  cursor: pointer;
  padding: 6px;
  margin-right: 4px;
}
.header-logo {
  height: 36px;
  width: auto;
  object-fit: contain;
}
.titulo { color: #00e5cc; font-size: 1.4rem; font-weight: 600; margin-left: 16px; }
.perfil { display: flex; align-items: center; gap: 12px; cursor: pointer; }
.perfil-info { display: flex; flex-direction: column; align-items: flex-end; }
.perfil-nome { color: #ffffff; font-size: 0.9rem; font-weight: 600; }
.perfil-cargo { color: rgba(255,255,255,0.5); font-size: 0.75rem; }
.perfil-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background-color: #00e5cc;
  color: #0b1120;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.85rem;
}

@media (max-width: 767px) {
  .header { padding: 0 16px; }
  .hamburger-btn { display: inline-flex; align-items: center; justify-content: center; }
  .titulo { font-size: 1.05rem; margin-left: 8px; }
  .perfil-info { display: none; }
}
</style>
