import api from './api'

/**
 * Servicio para gestión de jugadores
 */

export const playerService = {
  // Obtener jugadores por equipo
  getByEquipo: async (equipoId) => {
    const response = await api.get(`/jugadores/equipo/${equipoId}`)
    return response.data
  },


  // Obtener todos los jugadores
  getAll: async () => {
    const response = await api.get('/jugadores')
    return response.data
  },

  // Obtener jugador por ID
  getById: async (jugadorId) => {
    const response = await api.get(`/jugadores/${jugadorId}`)
    return response.data
  },

  // Crear jugador
  create: async (jugadorData) => {
    const response = await api.post('/jugadores', jugadorData)
    return response.data
  },

  // Actualizar jugador
  update: async (jugadorId, jugadorData) => {
    const response = await api.put(`/jugadores/${jugadorId}`, jugadorData)
    return response.data
  },

  // Eliminar jugador
  delete: async (jugadorId) => {
    const response = await api.delete(`/jugadores/${jugadorId}`)
    return response.data
  },

  // Buscar jugadores
  search: async (query) => {
    const response = await api.get(`/jugadores/search?query=${query}`)
    return response.data
  }
}

export default playerService
