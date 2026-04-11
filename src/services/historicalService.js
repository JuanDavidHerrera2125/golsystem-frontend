import api from './api'

export const historicalService = {
  // Obtener todos los campeones
  getChampions: async () => {
    const response = await api.get('/historical/champions')
    return response.data
  },

  // Obtener goleadores históricos
  getTopScorers: async () => {
    const response = await api.get('/historical/top-scorers')
    return response.data
  },

  // Obtener mejores equipos
  getBestTeams: async () => {
    const response = await api.get('/historical/best-teams')
    return response.data
  },

  // Obtener jugadores MVP
  getMVPPlayers: async () => {
    const response = await api.get('/historical/mvp-players')
    return response.data
  },

  // Obtener estadísticas generales
  getGeneralStatistics: async () => {
    const response = await api.get('/historical/statistics')
    return response.data
  },

  // Obtener récords específicos
  getRecords: async () => {
    const response = await api.get('/historical/records')
    return response.data
  },

  // Obtener historia de un torneo específico
  getTournamentHistory: async (tournamentId) => {
    const response = await api.get(`/historical/tournaments/${tournamentId}`)
    return response.data
  },

  // Obtener historia de un equipo específico
  getTeamHistory: async (teamId) => {
    const response = await api.get(`/historical/teams/${teamId}`)
    return response.data
  },

  // Obtener historia de un jugador específico
  getPlayerHistory: async (playerId) => {
    const response = await api.get(`/historical/players/${playerId}`)
    return response.data
  }
}
