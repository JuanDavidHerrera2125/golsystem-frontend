import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search, Filter, Calendar, Eye, Edit, Trophy, Target, Clock, AlertCircle, Globe, Trophy as TrophyIcon, ChevronDown } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'
import { matchService } from '../../services/matchService'
import { tournamentService } from '../../services/tournamentService'
import { teamService } from '../../services/teamService'

const PartidosList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [matches, setMatches] = useState([])
  const [tournaments, setTournaments] = useState([])
  const [teams, setTeams] = useState([])
  const [selectedTournament, setSelectedTournament] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState('all')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // Leer torneo de query params si existe
  useEffect(() => {
    const torneoId = searchParams.get('torneo')
    if (torneoId) {
      setSelectedTournament(parseInt(torneoId))
      setViewMode('single')
    }
  }, [searchParams])

  // Cargar todo en secuencia: primero equipos y torneos, luego partidos
  useEffect(() => {
    const loadAllData = async () => {
      await loadTournaments()
      await loadTeams()
      // loadMatches se llama después de que teams y tournaments estén cargados
    }
    loadAllData()
  }, [])
  
  // Cargar partidos cuando cambie el torneo seleccionado o cuando teams/tournaments estén listos
  useEffect(() => {
    if (teams.length > 0 || tournaments.length > 0) {
      loadMatches()
    }
  }, [selectedTournament, teams, tournaments])

  const loadTournaments = async () => {
    try {
      const data = await tournamentService.getAll()
      setTournaments(data || [])
      return data || []
    } catch (error) {
      console.error('Error loading tournaments:', error)
      return []
    }
  }

  const loadTeams = async () => {
    try {
      const data = await teamService.getAll()
      setTeams(data || [])
      return data || []
    } catch (error) {
      console.error('Error loading teams:', error)
      return []
    }
  }

  // Función para enriquecer los datos de un partido con nombres reales
  const enrichMatchData = (match) => {
    if (!match) return null

    // Extraer IDs de equipos (pueden venir en diferentes formatos)
    const localId = match.equipoLocal?.id || match.equipoLocalId || match.localId
    const visitanteId = match.equipoVisitante?.id || match.equipoVisitanteId || match.visitanteId
    const torneoId = match.torneo?.id || match.torneoId

    // Buscar equipos en el cache local
    const equipoLocal = teams.find(t => t.id === localId) || match.equipoLocal
    const equipoVisitante = teams.find(t => t.id === visitanteId) || match.equipoVisitante
    const torneo = tournaments.find(t => t.id === torneoId) || match.torneo

    return {
      ...match,
      // Enriquecer equipo local
      equipoLocal: equipoLocal || { id: localId, nombre: match.equipoLocalNombre || `Equipo #${localId}` || 'Local' },
      equipoLocalId: localId,
      equipoLocalNombre: equipoLocal?.nombre || match.equipoLocalNombre || `Equipo #${localId}` || 'Local',
      equipoLocalLogo: equipoLocal?.logoUrl || equipoLocal?.logo || match.equipoLocalLogo,
      // Enriquecer equipo visitante
      equipoVisitante: equipoVisitante || { id: visitanteId, nombre: match.equipoVisitanteNombre || `Equipo #${visitanteId}` || 'Visitante' },
      equipoVisitanteId: visitanteId,
      equipoVisitanteNombre: equipoVisitante?.nombre || match.equipoVisitanteNombre || `Equipo #${visitanteId}` || 'Visitante',
      equipoVisitanteLogo: equipoVisitante?.logoUrl || equipoVisitante?.logo || match.equipoVisitanteLogo,
      // Enriquecer torneo
      torneo: torneo || { id: torneoId, nombre: match.torneoNombre || `Torneo #${torneoId}` || 'Sin Torneo' },
      torneoId: torneoId,
      torneoNombre: torneo?.nombre || match.torneoNombre || `Torneo #${torneoId}` || 'Sin Torneo'
    }
  }

  const loadMatches = async () => {
    try {
      setLoading(true)
      let data
      
      if (selectedTournament) {
        data = await tournamentService.getMatches(selectedTournament)
      } else {
        data = await matchService.getAll()
      }
      
      // Enriquecer los datos de cada partido
      const enrichedData = (data || []).map(enrichMatchData)
      
      setMatches(enrichedData)
      setError('')
    } catch (error) {
      console.error('Error loading matches:', error)
      setError('Error al cargar los partidos')
    } finally {
      setLoading(false)
    }
  }

  const handleTournamentChange = (tournamentId) => {
    if (tournamentId === 'all') {
      setSelectedTournament(null)
      setViewMode('all')
    } else {
      setSelectedTournament(parseInt(tournamentId))
      setViewMode('single')
    }
  }

  // Agrupar partidos por torneo para vista de "todos"
  const getMatchesByTournament = () => {
    const grouped = {}
    matches.forEach(match => {
      const torneoId = match.torneo?.id || match.torneoId || 'sin-torneo'
      const torneoName = match.torneo?.nombre || match.torneoNombre || 'Sin Torneo'
      
      if (!grouped[torneoId]) {
        grouped[torneoId] = {
          torneo: match.torneo,
          nombre: torneoName,
          partidos: []
        }
      }
      grouped[torneoId].partidos.push(match)
    })
    return grouped
  }

  const handleDeleteMatch = async () => {
    try {
      await matchService.delete(selectedMatch.id)
      await loadMatches()
      setShowDeleteModal(false)
      setSelectedMatch(null)
    } catch (error) {
      console.error('Error deleting match:', error)
      setError('Error al eliminar el partido')
    }
  }

  const filteredMatches = matches.filter(match =>
    (match.equipoLocal?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (match.equipoVisitante?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (match.torneo?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Obtener nombre del equipo con múltiples fallbacks
  const getEquipoLocalNombre = (row) => {
    return row.equipoLocalNombre || row.equipoLocal?.nombre || `Equipo #${row.equipoLocalId}` || 'Local'
  }
  
  const getEquipoVisitanteNombre = (row) => {
    return row.equipoVisitanteNombre || row.equipoVisitante?.nombre || `Equipo #${row.equipoVisitanteId}` || 'Visitante'
  }
  
  const getTorneoNombre = (row) => {
    return row.torneoNombre || row.torneo?.nombre || `Torneo #${row.torneoId}` || 'Sin Torneo'
  }

  const columns = [
    {
      key: 'match',
      title: 'Partido',
      render: (value, row) => {
        const score = (row.golesLocal !== null && row.golesLocal !== undefined && 
                      row.golesVisitante !== null && row.golesVisitante !== undefined) 
          ? `${row.golesLocal} - ${row.golesVisitante}` 
          : 'vs'
        const localNombre = getEquipoLocalNombre(row)
        const visitanteNombre = getEquipoVisitanteNombre(row)
        
        return (
          <div className="flex items-center space-x-3">
            <div className="text-right flex-1">
              <p className="font-medium text-white text-sm truncate max-w-[120px]" title={localNombre}>
                {localNombre}
              </p>
            </div>
            <div className="px-3">
              <p className={`font-bold text-lg ${
                row.estado === 'EN_CURSO' ? 'text-neon-green animate-pulse' : 'text-white'
              }`}>
                {score}
              </p>
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white text-sm truncate max-w-[120px]" title={visitanteNombre}>
                {visitanteNombre}
              </p>
            </div>
          </div>
        )
      }
    },
    {
      key: 'tournament',
      title: 'Torneo',
      render: (value, row) => (
        <div>
          <p className="font-medium text-white text-sm">{getTorneoNombre(row)}</p>
          <p className="text-xs text-white/60">{row.fase?.nombre || row.faseNombre || 'N/A'}</p>
        </div>
      )
    },
    {
      key: 'datetime',
      title: 'Fecha y Hora',
      render: (value, row) => {
        const date = row.fechaProgramada ? new Date(row.fechaProgramada) : null
        return (
          <div>
            <p className="font-medium text-white text-sm">{date ? date.toLocaleDateString() : 'Pendiente'}</p>
            <p className="text-xs text-white/60">{date ? date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</p>
          </div>
        )
      }
    },
    {
      key: 'stadium',
      title: 'Estadio',
      render: (value, row) => (
        <p className="text-white/80 text-sm">{row.estadio || 'N/A'}</p>
      )
    },
    {
      key: 'status',
      title: 'Estado',
      render: (value, row) => <StatusBadge status={row.estado} />
    }
  ]

  const actions = [
    {
      icon: Eye,
      label: 'Ver detalles',
      onClick: (match) => {
        navigate(`/partidos/${match.id}`)
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (match) => {
        navigate(`/partidos/editar/${match.id}`)
      }
    }
  ]

  const stats = [
    { 
      title: 'Total Partidos', 
      value: matches.length.toString(), 
      color: 'from-neon-green to-green-500' 
    },
    { 
      title: 'En Juego', 
      value: matches.filter(m => m.estado === 'EN_CURSO').length.toString(), 
      color: 'from-yellow-500 to-orange-500' 
    },
    { 
      title: 'Finalizados', 
      value: matches.filter(m => m.estado === 'FINALIZADO').length.toString(), 
      color: 'from-electric-blue to-blue-500' 
    },
    { 
      title: 'Programados', 
      value: matches.filter(m => m.estado === 'PROGRAMADO').length.toString(), 
      color: 'from-purple-500 to-pink-500' 
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header con Contexto de Torneo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">Partidos</h1>
            {selectedTournament && (
              <Badge variant="neon" className="flex items-center gap-1">
                <TrophyIcon className="w-3 h-3" />
                Modo Torneo
              </Badge>
            )}
            {!selectedTournament && (
              <Badge variant="info" className="flex items-center gap-1">
                <Globe className="w-3 h-3" />
                Vista Global
              </Badge>
            )}
          </div>
          <p className="text-white/60">
            {selectedTournament 
              ? `Partidos del torneo: ${tournaments.find(t => t.id === selectedTournament)?.nombre || 'Seleccionado'}`
              : 'Gestiona todos los partidos del sistema'
            }
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Selector de Torneo */}
          <div className="relative">
            <select
              value={selectedTournament || 'all'}
              onChange={(e) => handleTournamentChange(e.target.value)}
              className="appearance-none bg-white/5 border border-white/20 rounded-lg px-4 py-2 pr-10 text-white text-sm focus:outline-none focus:border-neon-green min-w-[200px]"
            >
              <option value="all" className="bg-gray-900">🌍 Todos los torneos</option>
              <optgroup label="Torneos Activos" className="bg-gray-900">
                {tournaments.map(torneo => (
                  <option key={torneo.id} value={torneo.id} className="bg-gray-900">
                    🏆 {torneo.nombre}
                  </option>
                ))}
              </optgroup>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60 pointer-events-none" />
          </div>
          
          <Link to="/partidos/crear">
            <Button icon={Plus}>
              Crear Partido
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-red-500/50 bg-red-500/10">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-red-400">{error}</p>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Stats Cards - Contextuales al torneo seleccionado */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className={selectedTournament ? 'border-neon-green/20' : ''}>
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-white/60 text-sm">
                {selectedTournament ? `${stat.title} (este torneo)` : stat.title}
              </p>
            </Card>
          </motion.div>
        ))}
      </div>
      
      {/* Info Banner - Modo Torneo */}
      {selectedTournament && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-neon-green/30 bg-neon-green/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrophyIcon className="w-5 h-5 text-neon-green" />
                <div>
                  <p className="text-white font-medium">
                    Viendo partidos de: {tournaments.find(t => t.id === selectedTournament)?.nombre}
                  </p>
                  <p className="text-white/60 text-sm">
                    Estás en el contexto de un torneo específico. Los datos mostrados pertenecen solo a este torneo.
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleTournamentChange('all')}
              >
                Ver Todos los Torneos
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Buscar partidos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={Search}
              />
            </div>
            <Button variant="outline" icon={Filter}>
              Filtros
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Live Match */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {matches.filter(m => m.estado === 'EN_CURSO').map((match) => {
          const score = (match.golesLocal !== null && match.golesLocal !== undefined && 
                        match.golesVisitante !== null && match.golesVisitante !== undefined) 
            ? `${match.golesLocal} - ${match.golesVisitante}` 
            : 'vs'
          const localNombre = getEquipoLocalNombre(match)
          const visitanteNombre = getEquipoVisitanteNombre(match)
          const torneoNombre = getTorneoNombre(match)
          
          return (
            <Card key={match.id} className="animate-glow border-2 border-neon-green/20">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse"></div>
                    <Badge variant="neon">EN VIVO</Badge>
                  </div>
                  <Link to={`/partidos/${match.id}`}>
                    <Button variant="outline" size="sm" icon={Eye}>
                      Ver en Vivo
                    </Button>
                  </Link>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-right flex-1">
                    <p className="font-bold text-white text-lg" title={localNombre}>{localNombre}</p>
                  </div>
                  <div className="px-6">
                    <p className="font-bold text-3xl text-neon-green">{score}</p>
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-bold text-white text-lg" title={visitanteNombre}>{visitanteNombre}</p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-white/60 text-sm">{torneoNombre}</span>
                  <span className="text-white/60 text-sm">{match.estadio || 'N/A'}</span>
                </div>
              </div>
            </Card>
          )
        })}
      </motion.div>

      {/* Matches Table - Agrupados por Torneo en modo Global */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        {loading ? (
          <Card>
            <Card.Content>
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green"></div>
              </div>
            </Card.Content>
          </Card>
        ) : selectedTournament ? (
          // Vista de un solo torneo: Tabla simple
          <Card>
            <Card.Header>
              <Card.Title>Partidos del Torneo</Card.Title>
              <Card.Description>Todos los partidos de este torneo</Card.Description>
            </Card.Header>
            <Card.Content>
              <Table
                columns={columns.filter(c => c.key !== 'tournament')} // Ocultar columna torneo en modo torneo
                data={filteredMatches}
                actions={actions}
              />
            </Card.Content>
          </Card>
        ) : (
          // Vista global: Partidos agrupados por torneo
          <div className="space-y-6">
            {Object.entries(getMatchesByTournament()).map(([torneoId, grupo]) => (
              <Card key={torneoId} className="overflow-hidden">
                {/* Header del Torneo */}
                <div className="bg-gradient-to-r from-white/10 to-white/5 border-b border-white/10 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <TrophyIcon className="w-5 h-5 text-neon-green" />
                      <div>
                        <h3 className="font-bold text-white">{grupo.nombre}</h3>
                        <p className="text-sm text-white/60">
                          {grupo.partidos.length} partido{grupo.partidos.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleTournamentChange(torneoId)}
                    >
                      Ver solo este torneo
                    </Button>
                  </div>
                </div>
                
                {/* Tabla de partidos del torneo */}
                <Card.Content className="p-0">
                  <Table
                    columns={columns.filter(c => c.key !== 'tournament')}
                    data={grupo.partidos.filter(match =>
                      (match.equipoLocal?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (match.equipoVisitante?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase())
                    )}
                    actions={actions}
                  />
                </Card.Content>
              </Card>
            ))}
            
            {Object.keys(getMatchesByTournament()).length === 0 && (
              <Card className="p-8 text-center">
                <p className="text-white/60">No hay partidos registrados</p>
              </Card>
            )}
          </div>
        )}
      </motion.div>

      {/* Recent Results - Contextuales al torneo seleccionado */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>
              {selectedTournament ? 'Resultados del Torneo' : 'Resultados Recientes'}
            </Card.Title>
            <Card.Description>
              {selectedTournament 
                ? 'Últimos partidos finalizados en este torneo'
                : 'Últimos partidos finalizados en todos los torneos'
              }
            </Card.Description>
          </Card.Header>
          
          <Card.Content>
            <div className="space-y-3">
              {matches
                .filter(m => m.estado === 'FINALIZADO')
                .slice(0, selectedTournament ? 5 : 3)
                .map((match) => {
                  const score = (match.golesLocal !== null && match.golesLocal !== undefined && 
                                match.golesVisitante !== null && match.golesVisitante !== undefined) 
                    ? `${match.golesLocal} - ${match.golesVisitante}` 
                    : 'vs'
                  const date = match.fechaProgramada ? new Date(match.fechaProgramada).toLocaleDateString() : 'Pendiente'
                  const localNombre = getEquipoLocalNombre(match)
                  const visitanteNombre = getEquipoVisitanteNombre(match)
                  const torneoNombre = getTorneoNombre(match)
                  
                  return (
                    <div key={match.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium text-white text-sm" title={localNombre}>{localNombre}</p>
                        </div>
                        <div className="px-3">
                          <p className="font-bold text-lg text-white">{score}</p>
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-white text-sm" title={visitanteNombre}>{visitanteNombre}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <p className="text-xs text-white/60">{date}</p>
                          {!selectedTournament && (
                            <p className="text-xs text-white/40">{torneoNombre}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              
              {matches.filter(m => m.estado === 'FINALIZADO').length === 0 && (
                <p className="text-center text-white/40 py-4">
                  No hay partidos finalizados {selectedTournament ? 'en este torneo' : 'aún'}
                </p>
              )}
            </div>
          </Card.Content>
        </Card>
      </motion.div>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Eliminar Partido"
        size="sm"
      >
        <Modal.Body>
          <div className="space-y-4">
            <p className="text-white/80">
              ¿Estás seguro que deseas eliminar el partido{' '}
              <strong>
                {selectedMatch ? getEquipoLocalNombre(selectedMatch) : 'Local'} vs {selectedMatch ? getEquipoVisitanteNombre(selectedMatch) : 'Visitante'}
              </strong>?
            </p>
            <p className="text-sm text-red-400">
              Esta acción no se puede deshacer y se eliminarán todos los datos asociados (goles, tarjetas, estadísticas).
            </p>
          </div>
        </Modal.Body>
        
        <Modal.Footer>
          <Button
            variant="ghost"
            onClick={() => setShowDeleteModal(false)}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteMatch}
          >
            Eliminar Partido
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    'EN_CURSO': { variant: 'neon', label: 'En Juego' },
    'FINALIZADO': { variant: 'info', label: 'Finalizado' },
    'PROGRAMADO': { variant: 'warning', label: 'Programado' },
    'SUSPENDIDO': { variant: 'danger', label: 'Suspendido' },
    'CANCELADO': { variant: 'danger', label: 'Cancelado' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default PartidosList
