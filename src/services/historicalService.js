import api from './api'

export const historicalService = {
  // Obtener todos los campeones
  getChampions: async () => {
    const response = await api.get('/historicos/campeones')
    return response.data
  },

  // Obtener goleadores históricos
  getTopScorers: async () => {
    const response = await api.get('/historicos/goleadores')
    return response.data
  },

  // Obtener mejores equipos
  getBestTeams: async () => {
    const response = await api.get('/historicos/mejores-equipos')
    return response.data
  },

  // Obtener jugadores MVP
  getMVPPlayers: async () => {
    const response = await api.get('/historicos/mvps')
    return response.data
  },

  // Obtener estadísticas generales
  getGeneralStatistics: async () => {
    const response = await api.get('/historicos/estadisticas')
    return response.data
  },

  // Obtener récords específicos
  getRecords: async () => {
    const response = await api.get('/historicos/records')
    return response.data
  },

  // Obtener historia de un torneo específico
  getTournamentHistory: async (tournamentId) => {
    const response = await api.get(`/historicos/torneos/${tournamentId}`)
    return response.data
  },

  // Obtener historia de un equipo específico
  getTeamHistory: async (teamId) => {
    const response = await api.get(`/historicos/equipos/${teamId}`)
    return response.data
  },

  // Obtener historia de un jugador específico
  getPlayerHistory: async (playerId) => {
    const response = await api.get(`/historicos/jugadores/${playerId}`)
    return response.data
  }
}
