import api from './api'

/**
 * Servicio para gestión de partidos en tiempo real
 * Incluye endpoints para el Match Center
 */

export const partidoService = {
  // Iniciar partido (cambia estado a EN_JUEGO)
  iniciar: async (partidoId) => {
    const response = await api.post(`/partidos/${partidoId}/iniciar`)
    return response.data
  },

  // Pausar partido
  pausar: async (partidoId) => {
    const response = await api.post(`/partidos/${partidoId}/pausar`)
    return response.data
  },

  // Reanudar partido
  reanudar: async (partidoId) => {
    const response = await api.post(`/partidos/${partidoId}/reanudar`)
    return response.data
  },

  // Entretiempo
  entretiempo: async (partidoId) => {
    const response = await api.post(`/partidos/${partidoId}/entretiempo`)
    return response.data
  },

  // Finalizar partido
  finalizar: async (partidoId, resultado) => {
    const response = await api.post(`/partidos/${partidoId}/finalizar`, resultado)
    return response.data
  },

  // Registrar evento (gol, tarjeta, etc.)
  registrarEvento: async (partidoId, evento) => {
    const response = await api.post(`/partidos/${partidoId}/eventos`, evento)
    return response.data
  },

  // Obtener eventos del partido
  getEventos: async (partidoId) => {
    const response = await api.get(`/partidos/${partidoId}/eventos`)
    return response.data
  },

  // Obtener estado del cronómetro
  getEstadoCronometro: async (partidoId) => {
    const response = await api.get(`/partidos/${partidoId}/estado-cronometro`)
    return response.data
  },

  // Obtener partido por ID
  getById: async (partidoId) => {
    const response = await api.get(`/partidos/${partidoId}`)
    return response.data
  },

  // Actualizar partido
  update: async (partidoId, data) => {
    const response = await api.put(`/partidos/${partidoId}`, data)
    return response.data
  }
}

export default partidoService
