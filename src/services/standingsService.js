import api from './api'

export const standingsService = {
  // Obtener todas las tablas de posiciones
  getAll: async () => {
    const response = await api.get('/tablas-posiciones')
    return response.data
  },

  // Obtener tabla por ID
  getById: async (id) => {
    const response = await api.get(`/tablas-posiciones/${id}`)
    return response.data
  },

  // Obtener tabla de posiciones por grupo (ordenada por puntos)
  getByGrupo: async (grupoId) => {
    const response = await api.get(`/tablas-posiciones/grupo/${grupoId}/ordenada`)
    return response.data
  },

  // Obtener entrada de tabla para un equipo específico
  getByGrupoAndEquipo: async (grupoId, equipoTorneoId) => {
    const response = await api.get(`/tablas-posiciones/grupo/${grupoId}/equipo-torneo/${equipoTorneoId}`)
    return response.data
  },

  // Obtener tablas por estado
  getByGrupoAndEstado: async (grupoId, estado) => {
    const response = await api.get(`/tablas-posiciones/grupo/${grupoId}/estado/${estado}`)
    return response.data
  },

  // Crear nueva entrada en tabla
  create: async (tablaData) => {
    const response = await api.post('/tablas-posiciones', tablaData)
    return response.data
  },

  // Actualizar entrada
  update: async (id, tablaData) => {
    const response = await api.put(`/tablas-posiciones/${id}`, tablaData)
    return response.data
  },

  // Cerrar tabla (no más modificaciones)
  cerrarTabla: async (id) => {
    const response = await api.put(`/tablas-posiciones/${id}/cerrar`)
    return response.data
  },

  // Abrir tabla (permitir modificaciones)
  abrirTabla: async (id) => {
    const response = await api.put(`/tablas-posiciones/${id}/abrir`)
    return response.data
  },

  // Actualizar estadísticas manualmente
  actualizarEstadisticas: async (grupoId, equipoTorneoId, estadisticas) => {
    const { pg, pe, pp, gf, gc, amarillas, rojas } = estadisticas
    const response = await api.put(
      `/tablas-posiciones/grupo/${grupoId}/equipo-torneo/${equipoTorneoId}/actualizar-estadisticas`,
      null,
      { params: { pg, pe, pp, gf, gc, amarillas, rojas } }
    )
    return response.data
  },

  // Eliminar entrada
  delete: async (id) => {
    const response = await api.delete(`/tablas-posiciones/${id}`)
    return response.data
  },

  // Inicializar tabla para un equipo (usado al generar fixture)
  inicializarParaEquipo: async (grupoId, equipoTorneoId) => {
    const response = await api.post('/tablas-posiciones/inicializar', null, {
      params: { grupoId, equipoTorneoId }
    })
    return response.data
  }
}
