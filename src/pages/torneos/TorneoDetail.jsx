import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Trophy, Users, Calendar, Target, Edit, Plus, Play, Eye, AlertCircle, X, Check, Search, Settings } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import { tournamentService } from '../../services/tournamentService'
import { teamService } from '../../services/teamService'
import { equipoTorneoService } from '../../services/equipoTorneoService'
import { phaseService } from '../../services/phaseService'
import { standingsService } from '../../services/standingsService'
import PhaseCard from '../../components/torneos/PhaseCard'
import PhaseConfig from '../../components/torneos/PhaseConfig'
import GroupStandings from '../../components/torneos/GroupStandings'
import FixtureView from '../../components/torneos/FixtureView'
import MatchResultForm from '../../components/torneos/MatchResultForm'
import MatchCenter from '../../components/partidos/MatchCenter'
import SancionesPanel from '../../components/torneos/SancionesPanel'
import GoleadoresTable from '../../components/torneos/GoleadoresTable'
import PartidosEnVivo from '../../components/torneos/PartidosEnVivo'

const TorneoDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(0)
  
  // Estados para datos del backend
  const [torneo, setTorneo] = useState(null)
  const [teams, setTeams] = useState([])
  const [matches, setMatches] = useState([])
  const [phases, setPhases] = useState([])
  const [grupos, setGrupos] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [generandoGrupos, setGenerandoGrupos] = useState(false)
  const [generandoFixture, setGenerandoFixture] = useState(false)

  // Estados para inscripción de equipos
  const [showInscribirModal, setShowInscribirModal] = useState(false)
  const [availableTeams, setAvailableTeams] = useState([])
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [inscribirLoading, setInscribirLoading] = useState(false)
  const [inscribirError, setInscribirError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  // Estados para gestión de fases
  const [showPhaseConfig, setShowPhaseConfig] = useState(false)
  const [phaseActionLoading, setPhaseActionLoading] = useState(false)
  const [configSuccessMessage, setConfigSuccessMessage] = useState('')

  // Estados para carga de resultados de partidos
  const [showResultModal, setShowResultModal] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [refreshingStandings, setRefreshingStandings] = useState(false)

  // Estados para Match Center
  const [showMatchCenter, setShowMatchCenter] = useState(false)
  const [selectedMatchForCenter, setSelectedMatchForCenter] = useState(null)

  // Refresh key para forzar recarga de componentes hijos (goleadores, standings)
  const [refreshKey, setRefreshKey] = useState(0)

  // Función para cargar datos del torneo y sincronizar con fases
  const fetchTournamentData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Obtener datos del torneo en paralelo
      const [tournamentData, teamsData, matchesData, phasesData, statisticsData] = await Promise.all([
        tournamentService.getById(id),
        tournamentService.getTeams(id).catch(() => []),
        tournamentService.getMatches(id).catch(() => []),
        tournamentService.getPhases(id).catch(() => []),
        tournamentService.getStatistics(id).catch(() => null)
      ])

      // SINCRONIZACIÓN: Encontrar fase activa y sincronizar metadatos al torneo
      const faseActiva = phasesData?.find(p => 
        p.estadoFase === 'CONFIGURACION' || p.estadoFase === 'EN_CURSO'
      ) || phasesData?.[0]

      const torneoSincronizado = {
        ...tournamentData,
        // Sincronizar cantidad de grupos desde la fase activa si existe
        cantidadDeGrupos: faseActiva?.cantidadGrupos || tournamentData?.cantidadDeGrupos || 0,
        // Metadatos adicionales de la fase
        faseActualId: faseActiva?.id || null,
        faseActualEstado: faseActiva?.estadoFase || 'SIN_FASE',
        faseActualNumero: faseActiva?.numeroFase || 0
      }

      setTorneo(torneoSincronizado)
      setTeams(teamsData || [])
      setMatches(matchesData || [])
      setPhases(phasesData || [])
      setStatistics(statisticsData)

      // Cargar grupos del backend
      let gruposData = []
      try {
        gruposData = await tournamentService.getGrupos(id, { _t: Date.now() })
        setGrupos(Array.isArray(gruposData) ? gruposData : [])
      } catch (gruposError) {
        setGrupos([])
      }

    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar el torneo')
    } finally {
      setLoading(false)
      // Incrementar refreshKey para forzar recarga de componentes hijos
      setRefreshKey(prev => prev + 1)
    }
  }

  // Cargar datos del torneo al montar el componente
  useEffect(() => {
    if (id) {
      fetchTournamentData()
    }
  }, [id])
  
  // Recargar datos cuando la ventana recibe foco (útil después de editar)
  useEffect(() => {
    const handleFocus = () => {
      if (id) {
        fetchTournamentData()
      }
    }
    
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [id])

  // Reactividad: Observar cambios en fases y recargar vista de Grupos
  useEffect(() => {
    // Este useEffect asegura que cualquier componente que dependa de phases
    // se re-renderice con los datos más recientes
  }, [phases])

  // Generar grupos mediante el backend
  const handleGenerarGrupos = async () => {
    try {
      setGenerandoGrupos(true)
      await tournamentService.generarGrupos(id)
      await fetchTournamentData()
      
    } catch (error) {
      const statusCode = error.response?.status
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message
      
      let mensaje = 'Error al generar grupos: '
      if (statusCode === 500) {
        mensaje += 'Error interno del servidor (500). El backend puede estar en mantenimiento.'
      } else if (statusCode === 404) {
        mensaje += 'Endpoint no encontrado (404). Verifica que el backend esté actualizado.'
      } else if (statusCode === 400) {
        mensaje += `Solicitud inválida: ${errorMessage}`
      } else {
        mensaje += errorMessage
      }
      
      alert(mensaje)
    } finally {
      setGenerandoGrupos(false)
    }
  }

  // Generar Fixture Mágico (encuentros) mediante el backend
  const handleGenerarFixture = async () => {
    try {
      setGenerandoFixture(true)
      const primeraFase = phases.find(p => p.numeroFase === 1) || phases[0];
      if (!primeraFase) {
        alert('No hay fases disponibles para generar el fixture.');
        return;
      }

      await tournamentService.generarFixtureFase(primeraFase.id, 'SOLO_IDA')
      await fetchTournamentData()
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message
      alert(`Error al generar encuentros: ${errorMessage}`)
    } finally {
      setGenerandoFixture(false)
    }
  }

  // Cargar equipos disponibles para inscripción
  const loadAvailableTeams = async () => {
    try {
      // Obtener todos los equipos activos
      const allTeams = await teamService.getActive()
      // Filtrar equipos que ya están inscritos en este torneo
      const enrolledTeamIds = teams.map(t => t.id)
      const available = allTeams.filter(team => !enrolledTeamIds.includes(team.id))
      setAvailableTeams(available)
    } catch (err) {
      setInscribirError('Error al cargar equipos disponibles')
    }
  }

  // Abrir modal de inscripción
  const handleOpenInscribirModal = () => {
    setShowInscribirModal(true)
    setSelectedTeamId('')
    setInscribirError('')
    setSearchTerm('')
    loadAvailableTeams()
  }

  // Inscribir equipo seleccionado
  const handleInscribirEquipo = async () => {
    if (!selectedTeamId) {
      setInscribirError('Debes seleccionar un equipo')
      return
    }

    setInscribirLoading(true)
    setInscribirError('')

    try {
      await equipoTorneoService.inscribirEquipo(parseInt(id), parseInt(selectedTeamId))
      // Recargar equipos del torneo
      const updatedTeams = await tournamentService.getTeams(id)
      setTeams(updatedTeams || [])
      setShowInscribirModal(false)
    } catch (err) {
      setInscribirError(err.response?.data?.message || 'Error al inscribir el equipo')
    } finally {
      setInscribirLoading(false)
    }
  }

  // Filtrar equipos disponibles por búsqueda
  const filteredAvailableTeams = availableTeams.filter(team =>
    team.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.codigoEquipo?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Handlers para gestión de fases
  const handleActivarFase = async (faseId) => {
    try {
      setPhaseActionLoading(true)
      await phaseService.activarFase(faseId)
      await fetchTournamentData()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al activar la fase')
    } finally {
      setPhaseActionLoading(false)
    }
  }

  const handleCerrarFase = async (faseId) => {
    try {
      setPhaseActionLoading(true)
      await phaseService.cerrarFase(faseId)
      await fetchTournamentData()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cerrar la fase')
    } finally {
      setPhaseActionLoading(false)
    }
  }

  const handleAvanzarFase = async (torneoId) => {
    try {
      setPhaseActionLoading(true)
      await phaseService.avanzarSiguienteFase(torneoId)
      await fetchTournamentData()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al avanzar a la siguiente fase')
    } finally {
      setPhaseActionLoading(false)
    }
  }

  const handleEliminarFase = async (faseId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta fase? Esta acción no se puede deshacer.\n\nSolo se pueden eliminar fases en estado CONFIGURACIÓN.')) {
      return
    }
    
    try {
      setPhaseActionLoading(true)
      await phaseService.eliminarFase(faseId)
      await fetchTournamentData()
    } catch (err) {
      alert(err.response?.data?.message || err.response?.data?.error || 'Error al eliminar la fase. Solo se pueden eliminar fases en estado CONFIGURACIÓN.')
    } finally {
      setPhaseActionLoading(false)
    }
  }

  // El Puente de Comunicación: Callback después de configurar fase
  const handleConfigurarFase = async (mensajeExito) => {
    setShowPhaseConfig(false)
    
    // Mostrar mensaje de éxito si se proporcionó
    if (mensajeExito) {
      setConfigSuccessMessage(mensajeExito)
      // Limpiar mensaje después de 5 segundos
      setTimeout(() => setConfigSuccessMessage(''), 5000)
    }
    
    // Esperar 2 segundos para que el backend termine de recrear grupos
    await new Promise(resolve => setTimeout(resolve, 2000))
    await fetchTournamentData()
    setActiveTab(2) // Index 2 = Grupos
  }

  // Handlers para controlar estado del torneo
  const handleIniciarTorneo = async () => {
    try {
      setPhaseActionLoading(true)
      await tournamentService.start(id)
      await fetchTournamentData()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al iniciar el torneo')
    } finally {
      setPhaseActionLoading(false)
    }
  }

  const handleFinalizarTorneo = async () => {
    try {
      setPhaseActionLoading(true)
      await tournamentService.finish(id)
      await fetchTournamentData()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al finalizar el torneo')
    } finally {
      setPhaseActionLoading(false)
    }
  }

  // Handlers para carga de resultados de partidos
  const handleOpenResultModal = (match) => {
    setSelectedMatch(match)
    setShowResultModal(true)
  }

  // Handler para abrir Match Center - Redirige a la pagina dedicada de partidos
  const handleOpenMatchCenter = (match) => {
    navigate(`/partidos/${match.id}/match-center`)
  }

  // Handler para cerrar Match Center y recargar datos
  const handleCloseMatchCenter = () => {
    setShowMatchCenter(false)
    setSelectedMatchForCenter(null)
    // Recargar datos para reflejar cambios (incluye standings y goleadores)
    fetchTournamentData()
  }

  const handleCloseResultModal = () => {
    setShowResultModal(false)
    setSelectedMatch(null)
  }

  const handleResultadoGuardado = async () => {
    setShowResultModal(false)
    setSelectedMatch(null)
    await fetchTournamentData()
    // Forzar recarga de standings y goleadores
    setRefreshKey(prev => prev + 1)
  }

  const canAvanzarFase = () => {
    if (!phases || phases.length === 0) return false
    
    const ultimaFase = phases.reduce((max, phase) => 
      phase.numeroFase > max.numeroFase ? phase : max, phases[0])
    
    // La fase debe estar explícitamente finalizada
    if (ultimaFase?.estadoFase?.toLowerCase() === 'finalizada') {
      return true
    }
    
    // O verificar si todos los partidos de la fase están finalizados
    const partidosDeUltimaFase = matches.filter(m => m.fase?.id === ultimaFase?.id)
    if (partidosDeUltimaFase.length > 0) {
      const todosFinalizados = partidosDeUltimaFase.every(
        m => m.estado?.toLowerCase() === 'finalizado' || m.estado?.toLowerCase() === 'finalizada'
      )
      if (todosFinalizados && ultimaFase?.estadoFase?.toLowerCase() !== 'finalizada') {
        // Mostrar alerta de que se puede cerrar la fase
        return true
      }
    }
    
    return false
  }

  /**
   * FAB - Botón de Acción Principal contextual
   * Cambia según el estado del torneo y la fase actual
   */
  const getFabButton = () => {
    // Sin fases configuradas - Crear primera fase
    if (phases.length === 0) {
      return (
        <Button 
          variant="primary" 
          size="sm" 
          icon={Plus}
          onClick={() => setShowPhaseConfig(true)}
          className="animate-glow"
        >
          Crear Fase 1
        </Button>
      )
    }
    
    // Hay fase en CONFIGURACION - Configurar
    const faseEnConfiguracion = phases.find(p => p.estadoFase === 'CONFIGURACION')
    if (faseEnConfiguracion) {
      return (
        <Button 
          variant="primary" 
          size="sm" 
          icon={Settings}
          onClick={() => setShowPhaseConfig(true)}
          className="animate-glow"
        >
          Configurar Fase
        </Button>
      )
    }
    
    // Torneo en CONFIGURACION - Iniciar
    if (torneo?.estado === 'CONFIGURACION') {
      return (
        <Button 
          variant="primary" 
          size="sm" 
          icon={Play}
          onClick={handleIniciarTorneo}
          loading={phaseActionLoading}
        >
          Iniciar Torneo
        </Button>
      )
    }
    
    // Fase EN_CURSO - Ir a partidos
    const faseEnCurso = phases.find(p => p.estadoFase === 'EN_CURSO')
    if (faseEnCurso) {
      return (
        <Button 
          variant="primary" 
          size="sm" 
          icon={Eye}
          onClick={() => setActiveTab(3)} // Ir a pestaña Partidos
        >
          Ver Partidos
        </Button>
      )
    }
    
    // Verificar si hay fase con partidos finalizados listos para cerrar
    const ultimaFase = phases.reduce((max, phase) => 
      phase.numeroFase > max.numeroFase ? phase : max, phases[0])
    
    const partidosDeUltimaFase = matches.filter(m => m.fase?.id === ultimaFase?.id)
    const todosPartidosFinalizados = partidosDeUltimaFase.length > 0 && 
      partidosDeUltimaFase.every(m => 
        m.estado?.toLowerCase() === 'finalizado' || m.estado?.toLowerCase() === 'finalizada'
      )
    
    // Fase tiene partidos finalizados pero no está cerrada - Ofrecer cerrar fase
    if (todosPartidosFinalizados && ultimaFase?.estadoFase?.toLowerCase() !== 'finalizada') {
      return (
        <Button 
          variant="success" 
          size="sm" 
          icon={Check}
          onClick={() => handleCerrarFase(ultimaFase.id)}
          loading={phaseActionLoading}
          className="animate-glow"
        >
          Cerrar Fase {ultimaFase.numeroFase}
        </Button>
      )
    }
    
    // Última fase finalizada - Avanzar siguiente
    if (canAvanzarFase()) {
      return (
        <Button 
          variant="success" 
          size="sm" 
          icon={Plus}
          onClick={handleAvanzarFase}
          loading={phaseActionLoading}
        >
          Nueva Fase
        </Button>
      )
    }
    
    // Torneo EN_CURSO - Finalizar
    if (torneo?.estado === 'EN_CURSO') {
      return (
        <Button 
          variant="success" 
          size="sm" 
          icon={Trophy}
          onClick={handleFinalizarTorneo}
          loading={phaseActionLoading}
        >
          Finalizar Torneo
        </Button>
      )
    }
    
    // Default: Configurar fases
    return (
      <Button 
        variant="outline" 
        size="sm" 
        icon={Settings}
        onClick={() => setShowPhaseConfig(true)}
      >
        Fases
      </Button>
    )
  }

  // Definición de pestañas con iconos (debe coincidir con el array tabs)
  const tabItems = [
    { id: 'general', label: 'General', icon: Trophy },
    { id: 'fases', label: 'Fases', icon: Settings },
    { id: 'clasificacion', label: 'Clasificación', icon: Target },
    { id: 'partidos', label: 'Partidos', icon: Play },
    { id: 'equipos', label: 'Equipos', icon: Users }
  ]

  const tabs = [
    {
      label: 'General',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            {/* Partidos en Vivo - Solo cuando hay partidos activos */}
            <PartidosEnVivo 
              torneoId={id} 
              onGestionarPartido={(partido) => {
                // Convertir formato de partido y abrir Match Center
                const matchData = {
                  ...partido,
                  id: partido.encuentroId || partido.id,
                  equipoLocalNombre: partido.equipoLocal?.nombre || partido.equipoLocalNombre,
                  equipoVisitanteNombre: partido.equipoVisitante?.nombre || partido.equipoVisitanteNombre,
                }
                handleOpenMatchCenter(matchData)
              }}
            />
            
            {/* Grid de Información General */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <Card.Header>
                  <Card.Title>Detalles del Torneo</Card.Title>
                </Card.Header>
                <Card.Content>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-white/60">Categoría</p>
                      <p className="font-medium text-white">{torneo?.categoria || 'No especificada'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-white/60">Descripción</p>
                      <p className="text-white/80">{torneo?.descripcion || 'Sin descripción'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-white/60">Estado</p>
                      <StatusBadge status={torneo?.estado || 'CONFIGURACION'} />
                    </div>
                    <div>
                      <p className="text-sm text-white/60">Logo URL</p>
                      <p className="font-medium text-neon-green text-sm truncate">{torneo?.logoUrl || 'Sin logo'}</p>
                    </div>
                  </div>
                </Card.Content>
              </Card>

              <Card>
                <Card.Header>
                  <Card.Title>Configuración</Card.Title>
                </Card.Header>
                <Card.Content>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-white/60">ID del Torneo</span>
                      <span className="font-medium text-white">{torneo?.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Jugadores Mínimos</span>
                      <span className="font-medium text-white">{torneo?.minJugadores || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Jugadores Máximos</span>
                      <span className="font-medium text-white">{torneo?.maxJugadores || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Equipos Inscritos</span>
                      <span className="font-medium text-white">{teams.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Fases Configuradas</span>
                      <span className="font-medium text-white">{phases.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Fase Actual</span>
                      <span className="font-medium text-white">
                        {torneo?.faseActualNumero > 0 
                          ? `Fase ${torneo.faseActualNumero}` 
                          : 'Sin fase activa'}
                      </span>
                    </div>
                  </div>
                </Card.Content>
              </Card>
            </div>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Fases',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Gestión de Fases</h3>
                <p className="text-sm text-white/60 mt-1">
                  {phases.length > 0 
                    ? `${phases.length} fase(s) configurada(s)`
                    : 'No hay fases configuradas'}
                </p>
              </div>
              <Button 
                icon={Plus}
                onClick={() => setShowPhaseConfig(true)}
                disabled={canAvanzarFase()}
                className={
                  // Efecto de Brillo: Mostrar cuando requiere configuración
                  (torneo?.faseActualEstado === 'CONFIGURACION' || phases.length === 0) 
                    ? 'animate-glow' 
                    : ''
                }
                title={
                  (torneo?.faseActualEstado === 'CONFIGURACION' || phases.length === 0)
                    ? '⚡ Configuración requerida'
                    : 'Nueva Fase'
                }
              >
                {torneo?.faseActualEstado === 'CONFIGURACION' ? 'Configurar Mundo' : 'Nueva Fase'}
              </Button>
            </div>

            {phases.length === 0 ? (
              <Card className="p-8">
                <div className="text-center">
                  <div className="text-6xl mb-4">🏆</div>
                  <h4 className="text-lg font-bold text-white mb-2">Sin Fases Configuradas</h4>
                  <p className="text-white/60 mb-4">
                    Comienza configurando la Fase 1 del torneo
                  </p>
                  <Button icon={Plus} onClick={() => setShowPhaseConfig(true)}>
                    Configurar Fase 1
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {phases
                  .sort((a, b) => a.numeroFase - b.numeroFase)
                  .map((phase) => (
                    <PhaseCard
                      key={phase.id}
                      phase={{...phase, estado: phase.estadoFase}}
                      onActivate={handleActivarFase}
                      onClose={handleCerrarFase}
                      onAdvance={handleAvanzarFase}
                      onDelete={handleEliminarFase}
                      canAdvance={canAvanzarFase()}
                      loading={phaseActionLoading}
                    />
                  ))}
              </div>
            )}

            {/* Modal de configuración de fase - Componente Independiente */}
            {showPhaseConfig && (
              <PhaseConfig
                torneoId={parseInt(id)}
                faseActual={phases.find(p => p.estadoFase === 'CONFIGURACION')}
                fasesExistentes={phases}
                onConfigurar={handleConfigurarFase}
                onCancel={() => setShowPhaseConfig(false)}
              />
            )}
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Clasificación',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Distribución por Grupos</h3>
                {/* Reflejo Visual: Mostrar configuración detectada de la fase */}
                {torneo?.cantidadDeGrupos > 0 ? (
                  <p className="text-sm text-neon-green mt-1">
                    📊 Configuración detectada: {' '}
                    <strong>{torneo.cantidadDeGrupos} Grupo{torneo.cantidadDeGrupos !== 1 ? 's' : ''}</strong>
                    {torneo?.faseActualEstado && (
                      <span className="text-white/60">
                        {' '}• Fase {torneo.faseActualNumero} ({torneo.faseActualEstado})
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="text-sm text-white/60 mt-1">
                    {grupos.length > 0 
                      ? `${grupos.length} grupo(s) generado(s)`
                      : `Sin grupos • ${teams.length} equipo(s) inscrito(s)`
                    }
                  </p>
                )}
              </div>
              <div className="flex space-x-2">
                {/* Botón Generar/Regenerar - Solo en CONFIGURACION */}
                {torneo?.estado === 'CONFIGURACION' && teams.length > 0 && (
                  <Button 
                    icon={Play}
                    variant={grupos.length > 0 ? "outline" : "primary"}
                    onClick={handleGenerarGrupos}
                    loading={generandoGrupos}
                    disabled={generandoGrupos}
                    title={grupos.length > 0 ? "Regenerar grupos (elimina los actuales)" : "Generar grupos por primera vez"}
                  >
                    {generandoGrupos 
                      ? (grupos.length > 0 ? 'Regenerando...' : 'Generando...')
                      : (grupos.length > 0 ? '🔄 Regenerar Grupos' : '⚡ Generar Grupos')
                    }
                  </Button>
                )}
                {/* Indicador de grupos cerrados - Cuando no está en CONFIGURACION pero hay grupos */}
                {torneo?.estado !== 'CONFIGURACION' && grupos.length > 0 && (
                  <Badge variant="primary" className="flex items-center space-x-1">
                    <span>🔒</span>
                    <span>Grupos Cerrados</span>
                  </Badge>
                )}
                {/* Botón Agregar Equipo - Solo en CONFIGURACION */}
                {torneo?.estado === 'CONFIGURACION' && (
                  <Button icon={Plus} onClick={handleOpenInscribirModal}>
                    Agregar Equipo
                  </Button>
                )}
              </div>
            </div>

            {/* DEBUG INFO - Visible en desarrollo */}
            {process.env.NODE_ENV === 'development' && (
              <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg mb-4 flex items-center justify-between">
                <p className="text-xs text-purple-400">
                  DEBUG: grupos del backend = {grupos.length} • 
                  equipos = {teams.length}
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => fetchTournamentData()}
                >
                  🔄 Recargar
                </Button>
              </div>
            )}

            
            {/* Sin grupos generados */}
            {grupos.length === 0 && teams.length > 0 && (
              <Card className="p-8 text-center">
                <div className="text-6xl mb-4">🎲</div>
                <h4 className="text-lg font-bold text-white mb-2">
                  {torneo?.estado === 'CONFIGURACION' 
                    ? 'Grupos no generados' 
                    : 'Torneo sin grupos definidos'}
                </h4>
                <p className="text-white/60 mb-4">
                  Hay {teams.length} equipos inscritos. Configura una fase para generar grupos.
                </p>
                {torneo?.estado !== 'CONFIGURACION' && (
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <p className="text-sm text-yellow-400">
                      ⚠️ El torneo está en estado {torneo?.estado}. Los grupos se generan al activar una fase.
                    </p>
                  </div>
                )}
              </Card>
            )}

            {/* Sin equipos */}
            {teams.length === 0 && (
              <Card className="p-8 text-center">
                <p className="text-white/60 mb-4">No hay equipos registrados en este torneo</p>
                {torneo?.estado === 'CONFIGURACION' && (
                  <Button icon={Plus} onClick={handleOpenInscribirModal}>
                    Agregar Primer Equipo
                  </Button>
                )}
              </Card>
            )}

            {/* Grupos del backend - NUEVA VISTA INTEGRADA */}
            {grupos.length > 0 && (
              <div className="space-y-8">
                {grupos.map((grupo) => (
                  <div key={grupo.id} className="space-y-4">
                    {/* Header del Grupo */}
                    <div className="flex items-center justify-between bg-white/5 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-neon-green/20 flex items-center justify-center">
                          <span className="text-lg font-bold text-neon-green">
                            {grupo.nombre?.charAt(0) || 'G'}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-lg">{grupo.nombre}</h4>
                          <p className="text-sm text-white/60">
                            {grupo.equipos?.length || 0} equipos • 
                            Fase {phases.find(p => p.id === grupo.faseId)?.numeroFase || '1'}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">
                        {grupo.equipos?.length || 0} equipos
                      </Badge>
                    </div>

                    {/* Grid de Tabla + Fixture */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      {/* Tabla de Posiciones */}
                      <GroupStandings
                        grupoId={grupo.id}
                        grupoNombre={grupo.nombre}
                        equipos={grupo.equipos || []}
                        refreshKey={refreshKey}
                      />

                      {/* Fixture de Partidos */}
                      <FixtureView 
                        grupoId={grupo.id}
                        grupoNombre={grupo.nombre}
                        onRegistrarResultado={handleOpenResultModal}
                        canEdit={torneo?.estado !== 'FINALIZADO'}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Info de grupos oficiales */}
            {grupos.length > 0 && (
              <Card className={`p-4 ${torneo?.estado === 'CONFIGURACION' ? 'bg-green-500/10 border-green-500/30' : 'bg-blue-500/10 border-blue-500/30'}`}>
                <div className="flex items-start space-x-3">
                  <div className={`text-xl ${torneo?.estado === 'CONFIGURACION' ? 'text-green-400' : 'text-blue-400'}`}>
                    {torneo?.estado === 'CONFIGURACION' ? '✅' : '🔒'}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${torneo?.estado === 'CONFIGURACION' ? 'text-green-400' : 'text-blue-400'}`}>
                      {torneo?.estado === 'CONFIGURACION' 
                        ? 'Grupos Oficiales Generados (Modificables)' 
                        : 'Grupos Oficiales Definidos (Bloqueados)'}
                    </p>
                    <p className="text-xs text-white/60 mt-1">
                      {torneo?.estado === 'CONFIGURACION' 
                        ? `Total: ${grupos.length} grupos listos. Puedes regenerarlos si es necesario.`
                        : `Total: ${grupos.length} grupos definitivos para el torneo ${torneo?.estado?.toLowerCase().replace('_', ' ')}.`
                      }
                    </p>
                  </div>
                </div>
              </Card>
            )}

          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Partidos',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Partidos del Torneo</h3>
              <div className="flex space-x-2">
                <Button icon={Plus}>
                  Nuevo Partido
                </Button>
              </div>
            </div>
            
            {matches.length === 0 ? (
              <Card className="p-8">
                <p className="text-center text-white/60">No hay partidos programados en este torneo</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matches.map((match) => (
                  <Card key={match.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <StatusBadge status={match.estado?.toLowerCase() || 'programado'} />
                        <span className="text-xs text-white/60">{match.fase?.nombre || 'Fase'}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-right flex-1">
                          <p className="font-medium text-white text-sm">{match.equipoLocal?.nombre || 'Local'}</p>
                        </div>
                        <div className="px-4">
                          <p className="font-bold text-neon-green text-xl">
                            {match.golesLocal !== null && match.golesVisitante !== null
                              ? `${match.golesLocal} - ${match.golesVisitante}`
                              : 'vs'}
                          </p>
                        </div>
                        <div className="text-left flex-1">
                          <p className="font-medium text-white text-sm">{match.equipoVisitante?.nombre || 'Visitante'}</p>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs text-white/60">
                          {match.fechaProgramada
                            ? new Date(match.fechaProgramada).toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : 'Fecha por definir'}
                        </span>
                        <Button 
                          variant="primary" 
                          size="sm" 
                          icon={Play}
                          onClick={() => handleOpenMatchCenter(match)}
                        >
                          Gestionar
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Equipos',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            {/* Estadísticas Generales */}
            {!statistics ? (
              <Card className="p-8">
                <p className="text-center text-white/60">No hay estadísticas disponibles para este torneo</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">{statistics?.totalMatches || 0}</h3>
                    <p className="text-white/60 text-sm">Total de Partidos</p>
                  </div>
                </Card>

                <Card>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">{statistics?.totalGoals || 0}</h3>
                    <p className="text-white/60 text-sm">Total de Goles</p>
                  </div>
                </Card>

                <Card>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">{statistics?.averageGoals?.toFixed(2) || '0.00'}</h3>
                    <p className="text-white/60 text-sm">Promedio de Goles</p>
                  </div>
                </Card>
              </div>
            )}
            
            {/* Goleadores del Torneo */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <GoleadoresTable torneoId={id} refreshKey={refreshKey} />
              </div>
              
              {/* Sanciones Activas */}
              <div>
                <SancionesPanel torneoId={id} />
              </div>
            </div>
          </div>
        </Tabs.Panel>
      )
    }
  ]

  // Estados de Carga: Skeleton screens mientras el "Mundo del Torneo" se reconstruye
  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center space-x-4">
          <div className="skeleton w-10 h-10 rounded-lg"></div>
          <div className="space-y-2">
            <div className="skeleton-text w-48"></div>
            <div className="skeleton-text w-24"></div>
          </div>
        </div>

        {/* Tabs Skeleton */}
        <div className="flex space-x-2 border-b border-white/10 pb-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="skeleton w-24 h-10 rounded-lg"></div>
          ))}
        </div>

        {/* Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 space-y-4">
            <div className="skeleton-text w-32"></div>
            <div className="space-y-3">
              <div className="skeleton-text w-full"></div>
              <div className="skeleton-text w-3/4"></div>
              <div className="skeleton-text w-1/2"></div>
            </div>
          </div>
          <div className="glass-card p-6 space-y-4">
            <div className="skeleton-text w-32"></div>
            <div className="space-y-3">
              <div className="skeleton-text w-full"></div>
              <div className="skeleton-text w-3/4"></div>
              <div className="skeleton-text w-1/2"></div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center py-8">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-neon-green"></div>
            <p className="text-white/60">Reconstruyendo el Mundo del Torneo...</p>
          </div>
        </div>
      </div>
    )
  }

  // Mostrar error si existe
  if (error) {
    return (
      <div className="space-y-6">
        <Link to="/torneos">
          <Button variant="ghost" icon={ArrowLeft}>
            Volver
          </Button>
        </Link>
        <Card className="border-red-500/50">
          <Card.Content className="flex items-center space-x-4 py-8">
            <AlertCircle className="w-8 h-8 text-red-500" />
            <div>
              <h2 className="text-lg font-bold text-white mb-1">Error al cargar el torneo</h2>
              <p className="text-white/60">{error}</p>
            </div>
          </Card.Content>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 relative">
      {/* Toast de éxito - Configuración de fase */}
      {configSuccessMessage && (
        <motion.div
          initial={{ opacity: 0, y: -50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -50, x: '-50%' }}
          className="fixed top-6 left-1/2 z-50 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl shadow-2xl shadow-green-500/30 flex items-center space-x-3 min-w-[400px] max-w-[600px]"
        >
          <div className="p-2 bg-white/20 rounded-full">
            <Check className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm">¡Configuración Guardada!</p>
            <p className="text-green-100 text-xs mt-0.5">{configSuccessMessage}</p>
          </div>
          <button 
            onClick={() => setConfigSuccessMessage('')}
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-white/80" />
          </button>
        </motion.div>
      )}

      {/* Header Simplificado */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center space-x-4">
          <Link to="/torneos">
            <Button variant="ghost" size="sm" icon={ArrowLeft}>
              Volver
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">{torneo?.nombre || 'Torneo'}</h1>
            <div className="flex items-center space-x-3 mt-1">
              <StatusBadge status={torneo?.estado || 'CONFIGURACION'} />
              <span className="text-white/60 text-sm">{torneo?.categoria}</span>
              {torneo?.faseActualNumero > 0 && (
                <Badge variant="outline" className="text-xs">
                  Fase {torneo.faseActualNumero} • {torneo.faseActualEstado}
                </Badge>
              )}
            </div>
          </div>
        </div>
        
        {/* FAB - Botón de Acción Principal contextual */}
        <div className="flex items-center space-x-2">
          <Link to={`/torneos/editar/${id}`}>
            <Button variant="ghost" size="sm" icon={Edit}>
              Editar
            </Button>
          </Link>
          
          {/* FAB contextual según estado */}
          {getFabButton()}
        </div>
      </motion.div>

      {/* Tabs con Iconos */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/5 border border-white/10 rounded-xl overflow-hidden"
      >
        {/* Tab Headers con Iconos */}
        <div className="flex border-b border-white/10">
          {tabItems.map((tab, index) => {
            const IconComponent = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(index)}
                className={`flex-1 flex items-center justify-center space-x-2 py-4 px-4 text-sm font-medium transition-all ${
                  activeTab === index
                    ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
        
        {/* Tab Content */}
        <div className="p-6">
          {tabs[activeTab]?.content}
        </div>
      </motion.div>

      {/* Modal de Inscripción de Equipos */}
      <Modal
        isOpen={showInscribirModal}
        onClose={() => setShowInscribirModal(false)}
        title="Inscribir Equipo al Torneo"
        size="md"
      >
        <Modal.Body>
          <div className="space-y-4">
            <p className="text-white/80 text-sm">
              Selecciona un equipo existente para inscribirlo en el torneo <strong>{torneo?.nombre}</strong>.
            </p>

            {/* Búsqueda */}
            <Input
              placeholder="Buscar equipo por nombre o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={Search}
            />

            {/* Error */}
            {inscribirError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-sm">{inscribirError}</p>
              </div>
            )}

            {/* Lista de equipos disponibles */}
            <div className="max-h-64 overflow-y-auto space-y-2">
              {filteredAvailableTeams.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-white/20 mx-auto mb-3" />
                  <p className="text-white/60 text-sm">
                    {searchTerm ? 'No se encontraron equipos con esa búsqueda' : 'No hay equipos disponibles para inscribir'}
                  </p>
                </div>
              ) : (
                filteredAvailableTeams.map((team) => (
                  <div
                    key={team.id}
                    onClick={() => setSelectedTeamId(team.id.toString())}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedTeamId === team.id.toString()
                        ? 'bg-neon-green/20 border border-neon-green/50'
                        : 'bg-white/5 hover:bg-white/10 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {team.logoUrl ? (
                        <img
                          src={team.logoUrl}
                          alt={team.nombre}
                          className="w-10 h-10 rounded-full object-cover bg-white/10"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-green to-green-500 flex items-center justify-center">
                          <Users className="w-5 h-5 text-white" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-white">{team.nombre}</p>
                        <p className="text-sm text-white/60">{team.codigoEquipo}</p>
                      </div>
                      {selectedTeamId === team.id.toString() && (
                        <Check className="w-5 h-5 text-neon-green" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="ghost"
            onClick={() => setShowInscribirModal(false)}
          >
            Cancelar
          </Button>
          <Button
            icon={Plus}
            loading={inscribirLoading}
            disabled={!selectedTeamId || inscribirLoading}
            onClick={handleInscribirEquipo}
          >
            {inscribirLoading ? 'Inscribiendo...' : 'Inscribir Equipo'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal de Configuración de Fases */}
      {showPhaseConfig && (
        <PhaseConfig
          torneoId={parseInt(id)}
          fasesExistentes={phases}
          onConfigurar={handleConfigurarFase}
          onCancel={() => setShowPhaseConfig(false)}
        />
      )}

      {/* Modal de Carga de Resultados de Partido */}
      {showResultModal && selectedMatch && (
        <MatchResultForm
          match={selectedMatch}
          onSuccess={handleResultadoGuardado}
          onCancel={handleCloseResultModal}
        />
      )}

      {/* Match Center - Pantalla completa para gestión de partido */}
      {showMatchCenter && selectedMatchForCenter && (
        <MatchCenter
          partido={selectedMatchForCenter}
          onClose={handleCloseMatchCenter}
          onPartidoUpdated={handleCloseMatchCenter}
        />
      )}
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    // Estados de torneo
    'configuracion': { variant: 'warning', label: 'Configuración' },
    'configuración': { variant: 'warning', label: 'Configuración' },
    'en_curso': { variant: 'success', label: 'En Curso' },
    'en curso': { variant: 'success', label: 'En Curso' },
    'finalizado': { variant: 'info', label: 'Finalizado' },
    'cancelado': { variant: 'error', label: 'Cancelado' },
    // Estados de fase/partido
    'active': { variant: 'success', label: 'Activo' },
    'activo': { variant: 'success', label: 'Activo' },
    'pending': { variant: 'warning', label: 'Pendiente' },
    'pendiente': { variant: 'warning', label: 'Pendiente' },
    'completed': { variant: 'info', label: 'Finalizado' },
    'completado': { variant: 'info', label: 'Finalizado' },
    'finalizada': { variant: 'info', label: 'Finalizada' },
    'en-juego': { variant: 'neon', label: 'En Juego' },
    'en_juego': { variant: 'neon', label: 'En Juego' },
    'programado': { variant: 'default', label: 'Programado' },
    'iniciado': { variant: 'neon', label: 'Iniciado' }
  }

  const normalizedStatus = status?.toLowerCase().replace(/-/g, '_')
  const config = statusConfig[normalizedStatus] || { variant: 'default', label: status || 'Desconocido' }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default TorneoDetail
