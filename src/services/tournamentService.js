import api from './api'

export const tournamentService = {
  // Obtener todos los torneos
  getAll: async () => {
    const response = await api.get('/tournaments')
    return response.data
  },

  // Obtener torneo por ID
  getById: async (id) => {
    const response = await api.get(`/tournaments/${id}`)
    return response.data
  },

  // Crear nuevo torneo
  create: async (tournamentData) => {
    const response = await api.post('/tournaments', tournamentData)
    return response.data
  },

  // Actualizar torneo
  update: async (id, tournamentData) => {
    const response = await api.put(`/tournaments/${id}`, tournamentData)
    return response.data
  },

  // Eliminar torneo
  delete: async (id) => {
    const response = await api.delete(`/tournaments/${id}`)
    return response.data
  },

  // Obtener equipos de un torneo
  getTeams: async (tournamentId) => {
    const response = await api.get(`/tournaments/${tournamentId}/teams`)
    return response.data
  },

  // Obtener partidos de un torneo
  getMatches: async (tournamentId) => {
    const response = await api.get(`/tournaments/${tournamentId}/matches`)
    return response.data
  },

  // Obtener tabla de posiciones
  getStandings: async (tournamentId) => {
    const response = await api.get(`/tournaments/${tournamentId}/standings`)
    return response.data
  },

  // Agregar equipo a torneo
  addTeam: async (tournamentId, teamId) => {
    const response = await api.post(`/tournaments/${tournamentId}/teams/${teamId}`)
    return response.data
  },

  // Generar fixture del torneo
  generateFixture: async (tournamentId) => {
    const response = await api.post(`/tournaments/${tournamentId}/generate-fixture`)
    return response.data
  }
}
