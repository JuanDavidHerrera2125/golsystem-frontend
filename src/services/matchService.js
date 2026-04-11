import api from './api'

export const matchService = {
  // Obtener todos los partidos
  getAll: async () => {
    const response = await api.get('/matches')
    return response.data
  },

  // Obtener partido por ID
  getById: async (id) => {
    const response = await api.get(`/matches/${id}`)
    return response.data
  },

  // Crear nuevo partido
  create: async (matchData) => {
    const response = await api.post('/matches', matchData)
    return response.data
  },

  // Actualizar partido
  update: async (id, matchData) => {
    const response = await api.put(`/matches/${id}`, matchData)
    return response.data
  },

  // Eliminar partido
  delete: async (id) => {
    const response = await api.delete(`/matches/${id}`)
    return response.data
  },

  // Iniciar partido
  start: async (id) => {
    const response = await api.post(`/matches/${id}/start`)
    return response.data
  },

  // Finalizar partido
  finish: async (id) => {
    const response = await api.post(`/matches/${id}/finish`)
    return response.data
  },

  // Agregar evento al partido
  addEvent: async (matchId, eventData) => {
    const response = await api.post(`/matches/${matchId}/events`, eventData)
    return response.data
  },

  // Obtener eventos del partido
  getEvents: async (matchId) => {
    const response = await api.get(`/matches/${matchId}/events`)
    return response.data
  },

  // Obtener alineación del partido
  getLineup: async (matchId) => {
    const response = await api.get(`/matches/${matchId}/lineup`)
    return response.data
  },

  // Establecer alineación del partido
  setLineup: async (matchId, lineupData) => {
    const response = await api.post(`/matches/${matchId}/lineup`, lineupData)
    return response.data
  },

  // Obtener estadísticas del partido
  getStatistics: async (matchId) => {
    const response = await api.get(`/matches/${matchId}/statistics`)
    return response.data
  },

  // Actualizar estadísticas del partido
  updateStatistics: async (matchId, statisticsData) => {
    const response = await api.put(`/matches/${matchId}/statistics`, statisticsData)
    return response.data
  }
}
