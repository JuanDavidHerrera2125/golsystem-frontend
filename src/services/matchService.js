import api from './api'

export const matchService = {
  // Obtener todos los partidos
  getAll: async () => {
    const response = await api.get('/encuentros')
    return response.data
  },

  // Obtener partido por ID
  getById: async (id) => {
    const response = await api.get(`/encuentros/${id}`)
    return response.data
  },

  // Obtener eventos de un partido (encuentro)
  getEventos: async (id) => {
    const response = await api.get(`/encuentros/${id}/eventos`)
    return response.data
  },

  // Registrar evento en un partido (alternativa a partidoService)
  registrarEvento: async (id, evento) => {
    const response = await api.post(`/encuentros/${id}/eventos`, evento)
    return response.data
  },

  // Obtener partidos por torneo
  getByTorneo: async (torneoId) => {
    const response = await api.get(`/encuentros/torneo/${torneoId}`)
    return response.data
  },

  // Obtener partidos por fase
  getByFase: async (faseId) => {
    const response = await api.get(`/encuentros/fase/${faseId}`)
    return response.data
  },

  // Obtener partidos por grupo
  getByGrupo: async (grupoId) => {
    const response = await api.get(`/encuentros/grupo/${grupoId}`)
    return response.data
  },

  // Obtener partidos por equipo
  getByEquipo: async (equipoId) => {
    const response = await api.get(`/encuentros/equipo/${equipoId}`)
    return response.data
  },

  // Obtener partidos por fase y estado
  getByFaseAndEstado: async (faseId, estado) => {
    const response = await api.get(`/encuentros/fase/${faseId}/estado/${estado}`)
    return response.data
  },

  // Obtener partidos entre fechas
  getByFechaEntre: async (inicio, fin) => {
    const response = await api.get('/encuentros/fecha-entre', {
      params: { inicio, fin }
    })
    return response.data
  },

  // Crear nuevo partido
  create: async (matchData) => {
    const response = await api.post('/encuentros', matchData)
    return response.data
  },

  // Actualizar partido
  update: async (id, matchData) => {
    const response = await api.put(`/encuentros/${id}`, matchData)
    return response.data
  },

  // Iniciar partido
  start: async (id) => {
    const response = await api.put(`/encuentros/${id}/iniciar`)
    return response.data
  },

  // Finalizar partido
  finish: async (id, golesLocal, golesVisitante) => {
    const response = await api.put(`/encuentros/${id}/finalizar`, null, {
      params: { golesLocal, golesVisitante }
    })
    return response.data
  },

  // Validar modificación de partido
  validateModification: async (id) => {
    const response = await api.get(`/encuentros/${id}/validar-modificacion`)
    return response.data
  },

  // Validar finalización de partido
  validateFinish: async (id) => {
    const response = await api.get(`/encuentros/${id}/validar-finalizacion`)
    return response.data
  },

  // Eliminar partido
  delete: async (id) => {
    const response = await api.delete(`/encuentros/${id}`)
    return response.data
  },

  // Generar fixture para un grupo (todos contra todos)
  generarFixtureGrupo: async (grupoId, formato = 'SOLO_IDA') => {
    const response = await api.post(`/encuentros/generar-fixture/grupo/${grupoId}`, null, {
      params: { formato }
    })
    return response.data
  },

  // Generar fixture completo para una fase (todos los grupos)
  generarFixtureFase: async (faseId, formato = 'SOLO_IDA') => {
    const response = await api.post(`/encuentros/generar-fixture/fase/${faseId}`, null, {
      params: { formato }
    })
    return response.data
  },

  // Registrar resultado de un partido (actualiza tabla automáticamente)
  registrarResultado: async (id, golesLocal, golesVisitante) => {
    const response = await api.post(`/encuentros/${id}/resultado`, null, {
      params: { golesLocal, golesVisitante }
    })
    return response.data
  }
}
