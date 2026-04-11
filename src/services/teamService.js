import api from './api'

export const teamService = {
  // Obtener todos los equipos
  getAll: async () => {
    const response = await api.get('/teams')
    return response.data
  },

  // Obtener equipo por ID
  getById: async (id) => {
    const response = await api.get(`/teams/${id}`)
    return response.data
  },

  // Crear nuevo equipo
  create: async (teamData) => {
    const response = await api.post('/teams', teamData)
    return response.data
  },

  // Actualizar equipo
  update: async (id, teamData) => {
    const response = await api.put(`/teams/${id}`, teamData)
    return response.data
  },

  // Eliminar equipo
  delete: async (id) => {
    const response = await api.delete(`/teams/${id}`)
    return response.data
  },

  // Obtener jugadores de un equipo
  getPlayers: async (teamId) => {
    const response = await api.get(`/teams/${teamId}/players`)
    return response.data
  },

  // Obtener partidos de un equipo
  getMatches: async (teamId) => {
    const response = await api.get(`/teams/${teamId}/matches`)
    return response.data
  },

  // Obtener estadísticas de un equipo
  getStatistics: async (teamId) => {
    const response = await api.get(`/teams/${teamId}/statistics`)
    return response.data
  },

  // Agregar jugador a equipo
  addPlayer: async (teamId, playerData) => {
    const response = await api.post(`/teams/${teamId}/players`, playerData)
    return response.data
  },

  // Eliminar jugador de equipo
  removePlayer: async (teamId, playerId) => {
    const response = await api.delete(`/teams/${teamId}/players/${playerId}`)
    return response.data
  }
}
