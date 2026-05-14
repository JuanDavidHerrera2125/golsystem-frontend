import { useState, useCallback } from 'react'
import { teamService } from '../services/teamService'

/**
 * Hook para gestionar la inscripción de equipos a un torneo
 */
export const useInscripcion = (teamsInscritos = [], onInscribir) => {
  const [showModal, setShowModal] = useState(false)
  const [availableTeams, setAvailableTeams] = useState([])
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const loadAvailableTeams = useCallback(async () => {
    try {
      const allTeams = await teamService.getActive()
      const enrolledTeamIds = teamsInscritos.map(t => t.id)
      const available = allTeams.filter(team => !enrolledTeamIds.includes(team.id))
      setAvailableTeams(available)
    } catch (err) {
      setError('Error al cargar equipos disponibles')
    }
  }, [teamsInscritos])

  const openModal = useCallback(() => {
    setShowModal(true)
    setSelectedTeamId('')
    setError('')
    setSearchTerm('')
    loadAvailableTeams()
  }, [loadAvailableTeams])

  const closeModal = useCallback(() => {
    setShowModal(false)
    setSelectedTeamId('')
    setError('')
    setSearchTerm('')
  }, [])

  const inscribir = useCallback(async () => {
    if (!selectedTeamId) {
      setError('Debes seleccionar un equipo')
      return { success: false }
    }

    setLoading(true)
    setError('')

    try {
      const result = await onInscribir(selectedTeamId)
      if (result.success) {
        closeModal()
      } else {
        setError(result.error)
      }
      return result
    } catch (err) {
      setError('Error al inscribir el equipo')
      return { success: false }
    } finally {
      setLoading(false)
    }
  }, [selectedTeamId, onInscribir, closeModal])

  const filteredTeams = availableTeams.filter(team =>
    team.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.codigoEquipo?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return {
    showModal,
    availableTeams: filteredTeams,
    selectedTeamId,
    loading,
    error,
    searchTerm,
    openModal,
    closeModal,
    setSelectedTeamId,
    setSearchTerm,
    inscribir
  }
}
