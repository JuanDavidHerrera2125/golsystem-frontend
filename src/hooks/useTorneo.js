import { useState, useEffect, useCallback } from 'react'
import { tournamentService } from '../services/tournamentService'
import { equipoTorneoService } from '../services/equipoTorneoService'
import { phaseService } from '../services/phaseService'
import { teamService } from '../services/teamService'

/**
 * Hook personalizado para gestionar todo el estado y lógica de un torneo
 * Separa la lógica de datos de la presentación
 */
export const useTorneo = (torneoId) => {
  // Estados principales
  const [torneo, setTorneo] = useState(null)
  const [teams, setTeams] = useState([])
  const [matches, setMatches] = useState([])
  const [phases, setPhases] = useState([])
  const [grupos, setGrupos] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Estados de operaciones
  const [generandoGrupos, setGenerandoGrupos] = useState(false)
  const [generandoFixture, setGenerandoFixture] = useState(false)
  const [phaseActionLoading, setPhaseActionLoading] = useState(false)

  // Cargar datos del torneo
  const fetchTournamentData = useCallback(async () => {
    if (!torneoId) return
    
    try {
      setLoading(true)
      setError(null)

      const [tournamentData, teamsData, matchesData, phasesData, statisticsData] = await Promise.all([
        tournamentService.getById(torneoId),
        tournamentService.getTeams(torneoId).catch(() => []),
        tournamentService.getMatches(torneoId).catch(() => []),
        tournamentService.getPhases(torneoId).catch(() => []),
        tournamentService.getStatistics(torneoId).catch(() => null)
      ])

      // Sincronizar fase activa
      const faseActiva = phasesData?.find(p => 
        p.estadoFase === 'CONFIGURACION' || p.estadoFase === 'EN_CURSO'
      ) || phasesData?.[0]

      const torneoSincronizado = {
        ...tournamentData,
        cantidadDeGrupos: faseActiva?.cantidadGrupos || tournamentData?.cantidadDeGrupos || 0,
        faseActualId: faseActiva?.id || null,
        faseActualEstado: faseActiva?.estadoFase || 'SIN_FASE',
        faseActualNumero: faseActiva?.numeroFase || 0
      }

      setTorneo(torneoSincronizado)
      setTeams(teamsData || [])
      setMatches(matchesData || [])
      setPhases(phasesData || [])
      setStatistics(statisticsData)

      // Cargar grupos
      try {
        const gruposData = await tournamentService.getGrupos(torneoId, { _t: Date.now() })
        setGrupos(Array.isArray(gruposData) ? gruposData : [])
      } catch {
        setGrupos([])
      }

    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar el torneo')
    } finally {
      setLoading(false)
    }
  }, [torneoId])

  // Cargar al montar
  useEffect(() => {
    fetchTournamentData()
  }, [fetchTournamentData])

  // Acciones del torneo
  const generarGrupos = async () => {
    try {
      setGenerandoGrupos(true)
      await tournamentService.generarGrupos(torneoId)
      await fetchTournamentData()
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Error al generar grupos' }
    } finally {
      setGenerandoGrupos(false)
    }
  }

  const generarFixture = async (formato = 'SOLO_IDA') => {
    try {
      setGenerandoFixture(true)
      const primeraFase = phases.find(p => p.numeroFase === 1) || phases[0]
      if (!primeraFase) throw new Error('No hay fases disponibles')
      
      await tournamentService.generarFixtureFase(primeraFase.id, formato)
      await fetchTournamentData()
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message || 'Error al generar fixture' }
    } finally {
      setGenerandoFixture(false)
    }
  }

  const inscribirEquipo = async (equipoId) => {
    try {
      await equipoTorneoService.inscribirEquipo(parseInt(torneoId), parseInt(equipoId))
      const updatedTeams = await tournamentService.getTeams(torneoId)
      setTeams(updatedTeams || [])
      return { success: true }
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Error al inscribir equipo' }
    }
  }

  const iniciarTorneo = async () => {
    try {
      setPhaseActionLoading(true)
      await tournamentService.start(torneoId)
      await fetchTournamentData()
      return { success: true }
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Error al iniciar torneo' }
    } finally {
      setPhaseActionLoading(false)
    }
  }

  const finalizarTorneo = async () => {
    try {
      setPhaseActionLoading(true)
      await tournamentService.finish(torneoId)
      await fetchTournamentData()
      return { success: true }
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Error al finalizar torneo' }
    } finally {
      setPhaseActionLoading(false)
    }
  }

  const accionesFase = {
    activar: async (faseId) => {
      try {
        setPhaseActionLoading(true)
        await phaseService.activarFase(faseId)
        await fetchTournamentData()
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message }
      } finally {
        setPhaseActionLoading(false)
      }
    },
    
    cerrar: async (faseId) => {
      try {
        setPhaseActionLoading(true)
        await phaseService.cerrarFase(faseId)
        await fetchTournamentData()
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message }
      } finally {
        setPhaseActionLoading(false)
      }
    },
    
    avanzar: async () => {
      try {
        setPhaseActionLoading(true)
        await phaseService.avanzarSiguienteFase(torneoId)
        await fetchTournamentData()
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message }
      } finally {
        setPhaseActionLoading(false)
      }
    },
    
    eliminar: async (faseId) => {
      try {
        setPhaseActionLoading(true)
        await phaseService.eliminarFase(faseId)
        await fetchTournamentData()
        return { success: true }
      } catch (err) {
        return { success: false, error: err.response?.data?.message }
      } finally {
        setPhaseActionLoading(false)
      }
    }
  }

  const recargarDatos = fetchTournamentData

  return {
    // Datos
    torneo,
    teams,
    matches,
    phases,
    grupos,
    statistics,
    loading,
    error,
    
    // Estados de operaciones
    generandoGrupos,
    generandoFixture,
    phaseActionLoading,
    
    // Acciones
    generarGrupos,
    generarFixture,
    inscribirEquipo,
    iniciarTorneo,
    finalizarTorneo,
    accionesFase,
    recargarDatos
  }
}
