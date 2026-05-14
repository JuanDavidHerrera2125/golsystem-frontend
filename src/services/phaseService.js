import api from './api'

export const phaseService = {
  // Configurar nueva fase
  configurarFase: async (faseConfig) => {
    const response = await api.post('/fases/configurar', faseConfig)
    return response.data
  },

  // Actualizar fase existente
  actualizarFase: async (faseId, faseData) => {
    const response = await api.put(`/fases/${faseId}`, faseData)
    return response.data
  },

  // Activar fase (CONFIGURACION → EN_CURSO)
  activarFase: async (faseId) => {
    const response = await api.post(`/fases/${faseId}/activar`)
    return response.data
  },

  // Cerrar fase (EN_CURSO → FINALIZADA)
  cerrarFase: async (faseId) => {
    const response = await api.post(`/fases/${faseId}/cerrar`)
    return response.data
  },

  // Avanzar a siguiente fase
  avanzarSiguienteFase: async (torneoId) => {
    const response = await api.post(`/fases/torneo/${torneoId}/avanzar`)
    return response.data
  },

  // Obtener estado enriquecido de una fase
  obtenerEstadoFase: async (faseId) => {
    const response = await api.get(`/fases/${faseId}/estado`)
    return response.data
  },

  // Verificar si una fase puede activarse
  puedeActivarFase: async (faseId) => {
    const response = await api.get(`/fases/${faseId}/puede-activar`)
    return response.data
  },

  // Obtener fases de un torneo
  getFasesByTorneo: async (torneoId) => {
    const response = await api.get(`/fases/torneo/${torneoId}`)
    return response.data
  },

  // Obtener el número máximo de fase de un torneo
  getMaxNumeroFase: async (torneoId) => {
    const response = await api.get(`/fases/torneo/${torneoId}/max-numero`)
    return response.data
  },

  // Obtener fase por ID
  getById: async (faseId) => {
    const response = await api.get(`/fases/${faseId}`)
    return response.data
  },

  // Obtener grupos de una fase
  getGruposByFase: async (faseId) => {
    const response = await api.get(`/fases/${faseId}/grupos`)
    return response.data
  },

  // Eliminar fase (solo si está en CONFIGURACION)
  eliminarFase: async (faseId) => {
    const response = await api.delete(`/fases/${faseId}`)
    return response.data
  },

  // Obtener la última fase finalizada del torneo
  getUltimaFaseFinalizada: async (torneoId) => {
    const response = await api.get(`/fases/torneo/${torneoId}/ultima-finalizada`)
    return response.data
  },

  // Obtener todas las fases ordenadas
  getFasesOrdenadas: async (torneoId) => {
    const response = await api.get(`/fases/torneo/${torneoId}/ordenadas`)
    return response.data
  }
}
