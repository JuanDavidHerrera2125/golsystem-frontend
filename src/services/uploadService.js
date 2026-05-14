import api from './api'

/**
 * Servicio para gestión de subida de archivos (logos, fotos, escudos)
 */

export const uploadService = {
  // Subir logo de equipo
  uploadLogo: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post('/upload/logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  // Subir foto de jugador
  uploadFotoJugador: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post('/upload/foto-jugador', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  // Subir escudo de torneo
  uploadEscudo: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post('/upload/escudo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  }
}

export default uploadService
