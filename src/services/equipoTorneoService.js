import api from './api'

/**
 * Servicio para manejar relaciones Equipo-Torneo
 * Según API_CONTRACT.md - Endpoints: /api/equipos-torneo
 */
export const equipoTorneoService = {
  // Obtener equipos activos en un torneo específico
  // GET /api/equipos-torneo/torneo/{torneoId}/activos
  getActivosByTorneo: async (torneoId) => {
    const response = await api.get(`/equipos-torneo/torneo/${torneoId}/activos`)
    return response.data
  },

  // Obtener cantidad de equipos activos en un torneo
  // GET /api/equipos-torneo/torneo/{torneoId}/count-activos
  countActivosByTorneo: async (torneoId) => {
    const response = await api.get(`/equipos-torneo/torneo/${torneoId}/count-activos`)
    return response.data
  },

  // Verificar si existe relación entre equipo y torneo
  // GET /api/equipos-torneo/torneo/{torneoId}/equipo/{equipoId}
  existsByTorneoAndEquipo: async (torneoId, equipoId) => {
    const response = await api.get(`/equipos-torneo/torneo/${torneoId}/equipo/${equipoId}`)
    return response.data
  },

  // Inscribir equipo existente a un torneo
  // POST /api/equipos-torneo
  inscribirEquipo: async (torneoId, equipoId) => {
    const response = await api.post('/equipos-torneo', {
      torneo: { id: torneoId },
      equipo: { id: equipoId },
      eliminado: false
    })
    return response.data
  },

  // Marcar equipo como eliminado en torneo (soft delete)
  // PUT /api/equipos-torneo/{id}/eliminar
  eliminarDeTorneo: async (id) => {
    const response = await api.put(`/equipos-torneo/${id}/eliminar`)
    return response.data
  },

  // Reactivar equipo en torneo
  // PUT /api/equipos-torneo/{id}/reactivar
  reactivarEnTorneo: async (id) => {
    const response = await api.put(`/equipos-torneo/${id}/reactivar`)
    return response.data
  }
}
