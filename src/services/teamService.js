import api from './api'

export const teamService = {
  // Obtener todos los equipos
  getAll: async () => {
    const response = await api.get('/equipos')
    return response.data
  },

  // Obtener equipo por ID
  getById: async (id) => {
    const response = await api.get(`/equipos/${id}`)
    return response.data
  },

  // Obtener equipo por código
  getByCodigo: async (codigoEquipo) => {
    const response = await api.get(`/equipos/codigo/${codigoEquipo}`)
    return response.data
  },

  // Obtener equipos activos
  getActive: async () => {
    const response = await api.get('/equipos/activos')
    return response.data
  },

  // Crear nuevo equipo
  create: async (teamData) => {
    const response = await api.post('/equipos', teamData)
    return response.data
  },

  // Actualizar equipo
  update: async (id, teamData) => {
    const response = await api.put(`/equipos/${id}`, teamData)
    return response.data
  },

  // Desactivar equipo
  deactivate: async (id) => {
    const response = await api.put(`/equipos/${id}/desactivar`)
    return response.data
  },

  // Activar equipo
  activate: async (id) => {
    const response = await api.put(`/equipos/${id}/activar`)
    return response.data
  },

  // Eliminar equipo
  delete: async (id) => {
    const response = await api.delete(`/equipos/${id}`)
    return response.data
  },

  // Verificar si existe equipo por código
  existsByCodigo: async (codigoEquipo) => {
    const response = await api.get(`/equipos/exists/codigo/${codigoEquipo}`)
    return response.data
  }
}
