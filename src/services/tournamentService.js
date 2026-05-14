import api from './api'
import { equipoTorneoService } from './equipoTorneoService'

export const tournamentService = {
  // Obtener todos los torneos
  getAll: async () => {
    const response = await api.get('/torneos')
    return response.data
  },

  // Obtener torneo por ID
  getById: async (id) => {
    const response = await api.get(`/torneos/${id}`)
    return response.data
  },

  // Obtener torneo por nombre
  getByName: async (name) => {
    const response = await api.get(`/torneos/nombre/${name}`)
    return response.data
  },

  // Crear nuevo torneo
  create: async (tournamentData) => {
    const response = await api.post('/torneos', tournamentData)
    return response.data
  },

  // Actualizar torneo
  update: async (id, tournamentData) => {
    const response = await api.put(`/torneos/${id}`, tournamentData)
    return response.data
  },

  // Eliminar torneo
  delete: async (id) => {
    const response = await api.delete(`/torneos/${id}`)
    return response.data
  },

  // Obtener torneos por estado
  getByState: async (state) => {
    const response = await api.get(`/torneos/estado/${state}`)
    return response.data
  },

  // Obtener torneos en configuración
  getInConfiguration: async () => {
    const response = await api.get('/torneos/configuracion')
    return response.data
  },

  // Obtener torneos en curso
  getInProgress: async () => {
    const response = await api.get('/torneos/curso')
    return response.data
  },

  // Iniciar torneo
  start: async (id) => {
    const response = await api.put(`/torneos/${id}/iniciar`)
    return response.data
  },

  // Finalizar torneo
  finish: async (id) => {
    const response = await api.put(`/torneos/${id}/finalizar`)
    return response.data
  },

  // Validar inicio de torneo
  validateStart: async (id) => {
    const response = await api.get(`/torneos/${id}/validar-inicio`)
    return response.data
  },

  // Verificar si existe torneo por nombre
  existsByName: async (name) => {
    const response = await api.get(`/torneos/exists/nombre/${name}`)
    return response.data
  },

  // Obtener equipos de un torneo
  // Usa equipoTorneoService según API_CONTRACT: GET /api/equipos-torneo/torneo/{id}/activos
  getTeams: async (id) => {
    const data = await equipoTorneoService.getActivosByTorneo(id)
    // La respuesta incluye objetos EquipoTorneo, extraer los equipos
    return data.map(et => et.equipo) || []
  },

  // Obtener partidos de un torneo
  getMatches: async (id) => {
    const response = await api.get(`/torneos/${id}/encuentros`)
    return response.data
  },

  // Obtener fases de un torneo
  getPhases: async (id) => {
    const response = await api.get(`/torneos/${id}/fases`)
    return response.data
  },

  // Obtener estadísticas de un torneo
  getStatistics: async (id) => {
    const response = await api.get(`/torneos/${id}/estadisticas`)
    return response.data
  },

  // Obtener grupos de un torneo
  getGrupos: async (id, params = {}) => {
    const response = await api.get(`/torneos/${id}/grupos`, { params })
    return response.data
  },

  // Generar/sortear grupos del torneo
  generarGrupos: async (id) => {
    const response = await api.post(`/torneos/${id}/generar-grupos`)
    return response.data
  },

  // Generar fixture de encuentros para una fase
  generarFixtureFase: async (faseId, formato = 'SOLO_IDA') => {
    const response = await api.post(`/encuentros/generar-fixture/fase/${faseId}?formato=${formato}`)
    return response.data
  },

  // Obtener tabla de goleadores del torneo
  getGoleadores: async (id) => {
    const response = await api.get(`/torneos/${id}/goleadores`)
    return response.data
  },

  // Obtener partidos en juego (activos) del torneo
  getPartidosActivos: async (id) => {
    const response = await api.get(`/torneos/${id}/encuentros/activos`)
    return response.data
  },

  // Obtener resumen completo del torneo
  getResumen: async (id) => {
    const response = await api.get(`/torneos/${id}/resumen`)
    return response.data
  }
}
