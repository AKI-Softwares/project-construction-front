import { createRouter, createWebHistory } from 'vue-router'
import Login from '../pages/Login/index.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login, meta: { public: true, title: 'Entrar' } },
  { path: '/forgot-password', component: () => import('../pages/ForgotPassword/index.vue'), meta: { public: true, title: 'Esqueci minha senha' } },
  { path: '/forgot-password/sent', component: () => import('../pages/ForgotPassword/Sent.vue'), meta: { public: true, title: 'E-mail enviado' } },
  { path: '/reset-password', component: () => import('../pages/ResetPassword/index.vue'), meta: { public: true, title: 'Redefinir senha' } },
  { path: '/reset-password/success', component: () => import('../pages/ResetPassword/Success.vue'), meta: { public: true, title: 'Senha redefinida' } },
  { path: '/register', component: () => import('../pages/Register/index.vue'), meta: { public: true, title: 'Criar conta' } },
  { path: '/change-password', component: () => import('../pages/ChangePassword/index.vue'), meta: { requiresAuth: true, title: 'Alterar senha' } },
  
  // 1. HOME PAGE: Nova tela de ações rápidas e cards limpos
  { path: '/dashboard', component: () => import('../pages/Dashboard/HomeView.vue'), meta: { requiresAuth: true, title: 'Painel de Controle' } },
  
  // 2. DASHBOARD DO ADMIN: Restaurada para o arquivo original index.vue que estava sumido
  { path: '/analytics', component: () => import('../pages/Dashboard/index.vue'), meta: { requiresAuth: true, title: 'Análises' } },
  
  { path: '/buildings', component: () => import('../pages/Buildings/index.vue'), meta: { requiresAuth: true, title: 'Empreendimentos' } },
  { path: '/buildings/:id', component: () => import('../pages/Buildings/Detail.vue'), meta: { requiresAuth: true, title: 'Empreendimento' } },
  { path: '/apartment-types', component: () => import('../pages/ApartmentTypes/index.vue'), meta: { requiresAuth: true, title: 'Tipos de Apartamento' } },
  { path: '/services', component: () => import('../pages/Services/index.vue'), meta: { requiresAuth: true, title: 'Serviços' } },
  { path: '/reinspections', component: () => import('../pages/Reinspections/index.vue'), meta: { requiresAuth: true, title: 'Re-inspeções' } },
  { path: '/visits', component: () => import('../pages/Visits/index.vue'), meta: { requiresAuth: true, title: 'Vistorias' } },
  { path: '/visits/:id', component: () => import('../pages/Visits/Detail.vue'), meta: { requiresAuth: true, title: 'Detalhe da Vistoria' } },
  { path: '/non-conformities', component: () => import('../pages/NonConformities/index.vue'), meta: { requiresAuth: true, title: 'Não Conformidades' } },
  
  // Rotas exclusivas da plataforma (Super Admin)
  { path: '/platform/companies', component: () => import('../pages/Platform/Companies/index.vue'), meta: { requiresAuth: true, title: 'Empresas', platformOnly: true } },
  { path: '/platform/companies/:id', component: () => import('../pages/Platform/CompanyDetail/index.vue'), meta: { requiresAuth: true, title: 'Empresa', platformOnly: true } },
  { path: '/platform/role-templates', component: () => import('../pages/Platform/RoleTemplates/index.vue'), meta: { requiresAuth: true, title: 'Modelos de Função', platformOnly: true } },
  { path: '/platform/catalog', component: () => import('../pages/Platform/Catalog/index.vue'), meta: { requiresAuth: true, title: 'Catálogo', platformOnly: true } },
  { path: '/platform/dashboard', component: () => import('../pages/Platform/Dashboard/index.vue'), meta: { requiresAuth: true, title: 'Painel da Plataforma', platformOnly: true } },
  
  { path: '/team/register', component: () => import('../pages/Team/Register.vue'), meta: { requiresAuth: true, title: 'Cadastrar Membro' } },
  { path: '/team', component: () => import('../pages/Team/index.vue'), meta: { requiresAuth: true, title: 'Equipe' } },
  { path: '/equipe', redirect: '/team' },
  
  // 3. RELATÓRIOS: Tela isolada de relatórios de vistoria
  { path: '/relatorios', component: () => import('../pages/Visits/Report.vue'), meta: { requiresAuth: true, title: 'Relatórios' } },
  
  { path: '/configuracoes', component: () => import('../pages/Settings/index.vue'), meta: { requiresAuth: true, title: 'Configurações' } },

  // Rota inexistente: volta ao painel (o guard manda para o login se não houver sessão)
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Decodifica o payload do JWT com segurança; null se o token for inválido
function decodeTokenPayload(token) {
  if (!token) return null
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Erro ao decodificar JWT Payload:', error)
    return null
  }
}

router.beforeEach((to) => {
  const token = localStorage.getItem('token')

  if (to.meta.requiresAuth && !token) return { path: '/login' }

  if (token) {
    const payload = decodeTokenPayload(token)
    const mustChange = !!payload?.mustChangePassword
    
    if (mustChange && to.path !== '/change-password') {
      return { path: '/change-password' }
    }
    
    if (to.path === '/login' && !mustChange) {
      return { path: '/dashboard' }
    }

    if (to.meta.platformOnly && !payload?.isPlatformAdmin) {
      return { path: '/dashboard' }
    }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | CheckObra` : 'CheckObra'
})

export default router
