import api from './api'

/**
 * Servicio para gestión de sanciones y suspensiones
 */

export const sancionService = {
  // Obtener sanciones activas de un torneo
  getByTorneo: async (torneoId) => {
    const response = await api.get(`/sanciones/torneo/${torneoId}/activas`)
    return response.data
  },

  // Obtener sanciones de un jugador
  getByJugador: async (jugadorEquipoTorneoId) => {
    const response = await api.get(`/sanciones/jugador/${jugadorEquipoTorneoId}`)
    return response.data
  },

  // Verificar si un jugador está sancionado
  verificarSancion: async (jugadorEquipoTorneoId, torneoId) => {
    const response = await api.get(`/sanciones/verificar`, {
      params: { jugadorId: jugadorEquipoTorneoId, torneoId }
    })
    return response.data
  },

  // Crear sanción manualmente
  create: async (sancionData) => {
    const response = await api.post('/sanciones', sancionData)
    return response.data
  },

  // Cumplir sanción (incrementar fechas cumplidas)
  cumplirSancion: async (sancionId) => {
    const response = await api.post(`/sanciones/${sancionId}/cumplir`)
    return response.data
  },

  // Desactivar sanción
  desactivar: async (sancionId) => {
    const response = await api.post(`/sanciones/${sancionId}/desactivar`)
    return response.data
  }
}

export default sancionService
