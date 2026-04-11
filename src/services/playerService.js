import api from './api'

export const playerService = {
  // Obtener todos los jugadores
  getAll: async () => {
    const response = await api.get('/players')
    return response.data
  },

  // Obtener jugador por ID
  getById: async (id) => {
    const response = await api.get(`/players/${id}`)
    return response.data
  },

  // Crear nuevo jugador
  create: async (playerData) => {
    const response = await api.post('/players', playerData)
    return response.data
  },

  // Actualizar jugador
  update: async (id, playerData) => {
    const response = await api.put(`/players/${id}`, playerData)
    return response.data
  },

  // Eliminar jugador
  delete: async (id) => {
    const response = await api.delete(`/players/${id}`)
    return response.data
  },

  // Obtener estadísticas de un jugador
  getStatistics: async (playerId) => {
    const response = await api.get(`/players/${playerId}/statistics`)
    return response.data
  },

  // Obtener partidos de un jugador
  getMatches: async (playerId) => {
    const response = await api.get(`/players/${playerId}/matches`)
    return response.data
  },

  // Obtener historial de transferencias
  getTransferHistory: async (playerId) => {
    const response = await api.get(`/players/${playerId}/transfers`)
    return response.data
  },

  // Transferir jugador a otro equipo
  transfer: async (playerId, newTeamId) => {
    const response = await api.post(`/players/${playerId}/transfer`, { newTeamId })
    return response.data
  }
}
