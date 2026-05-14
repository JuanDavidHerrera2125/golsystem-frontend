import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, Filter, User, Eye, Edit, Trash2, Trophy, Target, AlertCircle, TrendingUp, ChevronRight } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'
import { playerService } from '../../services/playerService'
import { historicalService } from '../../services/historicalService'

const JugadoresList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [players, setPlayers] = useState([])
  const [goleadores, setGoleadores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    loadPlayers()
  }, [])

  // Recargar goleadores cuando cambian los jugadores (para tener datos actualizados)
  useEffect(() => {
    if (players.length > 0) {
      loadGoleadores()
    }
  }, [players])

  const loadPlayers = async () => {
    try {
      setLoading(true)
      const data = await playerService.getAll()
      setPlayers(data)
      setError('')
    } catch (error) {
      console.error('Error loading players:', error)
      setError('Error al cargar los jugadores')
    } finally {
      setLoading(false)
    }
  }

  const loadGoleadores = async () => {
    try {
      console.log('[JugadoresList] Cargando goleadores históricos...')
      const data = await historicalService.getTopScorers()
      console.log('[JugadoresList] Respuesta históricos:', data)
      
      // Si hay datos válidos del servicio histórico (con goles > 0)
      if (data && data.length > 0 && data.some(g => (g.goles || 0) > 0)) {
        console.log(`[JugadoresList] Usando ${data.length} goleadores del servicio histórico`)
        setGoleadores(data.filter(g => (g.goles || 0) > 0).slice(0, 10))
      } else {
        // Fallback: usar los datos locales de jugadores que tengan goles
        console.log('[JugadoresList] Sin datos históricos, usando jugadores locales con goles > 0')
        const localGoleadores = players
          .filter(p => (p.goles || 0) > 0)
          .sort((a, b) => (b.goles || 0) - (a.goles || 0))
          .slice(0, 10)
          .map((p, index) => ({
            id: p.id,
            jugadorNombre: `${p.nombres} ${p.apellidos}`,
            equipoNombre: p.equipo?.nombre || 'Sin equipo',
            goles: p.goles || 0,
            partidosJugados: p.partidosJugados || 0,
            posicion: index + 1
          }))
        console.log('[JugadoresList] Goleadores locales:', localGoleadores)
        setGoleadores(localGoleadores)
      }
    } catch (error) {
      console.error('[JugadoresList] Error loading goleadores:', error)
      // Fallback a datos locales
      const localGoleadores = players
        .filter(p => (p.goles || 0) > 0)
        .sort((a, b) => (b.goles || 0) - (a.goles || 0))
        .slice(0, 10)
        .map((p, index) => ({
          id: p.id,
          jugadorNombre: `${p.nombres} ${p.apellidos}`,
          equipoNombre: p.equipo?.nombre || 'Sin equipo',
          goles: p.goles || 0,
          partidosJugados: p.partidosJugados || 0,
          posicion: index + 1
        }))
      setGoleadores(localGoleadores)
    }
  }

  const handleDeletePlayer = async () => {
    try {
      await playerService.delete(selectedPlayer.id)
      await loadPlayers()
      setShowDeleteModal(false)
      setSelectedPlayer(null)
    } catch (error) {
      console.error('Error deleting player:', error)
      setError('Error al eliminar el jugador')
    }
  }

  const filteredPlayers = players.filter(player =>
    (player.nombres || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (player.apellidos || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (player.documentoIdentidad || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  const columns = [
    {
      key: 'name',
      title: 'Jugador',
      render: (value, row) => {
        const calculateAge = (dob) => {
          if (!dob) return '?';
          const diffMs = Date.now() - new Date(dob).getTime();
          return Math.abs(new Date(diffMs).getUTCFullYear() - 1970);
        }
        
        return (
          <div className="flex items-center space-x-3">
            {row.fotoUrl ? (
              <img src={row.fotoUrl} alt={row.nombres} className="w-10 h-10 rounded-full object-cover border border-white/10" />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">{(row.nombres && row.nombres.charAt(0)) || 'J'}</span>
              </div>
            )}
            <div>
              <p className="font-medium text-white">{row.nombres} {row.apellidos}</p>
              <p className="text-sm text-white/60">ID: {row.documentoIdentidad} · {calculateAge(row.fechaNacimiento)} años</p>
            </div>
          </div>
        )
      }
    },
    {
      key: 'team',
      title: 'Información',
      render: (value, row) => (
        <div>
          <p className="text-sm text-white/80">Global</p>
        </div>
      )
    },
    {
      key: 'stats',
      title: 'Estadísticas',
      render: (value, row) => (
        <div className="text-sm space-y-1">
          <div className="flex items-center space-x-2">
            <Target className="w-3 h-3 text-neon-green" />
            <span className="text-white/80">{row.goles || 0} goles</span>
          </div>
          <div className="flex items-center space-x-2">
            <Trophy className="w-3 h-3 text-electric-blue" />
            <span className="text-white/80">{row.asistencias || 0} asist.</span>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Estado',
      render: (value, row) => <StatusBadge status={row.activo ? 'active' : 'inactive'} />
    }
  ]

  const actions = [
    {
      icon: Eye,
      label: 'Ver detalles',
      onClick: (player) => {
        navigate(`/jugadores/${player.id}`)
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (player) => {
        navigate(`/jugadores/editar/${player.id}`)
      }
    },
    {
      icon: Trash2,
      label: 'Eliminar',
      variant: 'danger',
      onClick: (player) => {
        setSelectedPlayer(player)
        setShowDeleteModal(true)
      }
    }
  ]

  const stats = [
    { 
      title: 'Total Jugadores', 
      value: players.length.toString(), 
      color: 'from-neon-green to-green-500' 
    },
    { 
      title: 'Activos', 
      value: players.filter(p => p.activo).length.toString(), 
      color: 'from-electric-blue to-blue-500' 
    },
    { 
      title: 'Goles Totales', 
      value: goleadores.reduce((sum, g) => sum + (g.goles || 0), 0).toString(), 
      color: 'from-yellow-500 to-orange-500' 
    },
    { 
      title: 'Goleadores', 
      value: goleadores.length.toString(), 
      color: 'from-purple-500 to-pink-500' 
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Jugadores</h1>
          <p className="text-white/60">Gestiona todos los jugadores del sistema</p>
        </div>
        
        <Link to="/jugadores/crear">
          <Button icon={Plus}>
            Crear Jugador
          </Button>
        </Link>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                <User className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-white/60 text-sm">{stat.title}</p>
            </Card>
          </motion.div>
        ))}
      </div>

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
                placeholder="Buscar jugadores..."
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Players Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card>
            <Card.Header>
              <Card.Title>Lista de Jugadores</Card.Title>
              <Card.Description>Todos los jugadores registrados en el sistema</Card.Description>
            </Card.Header>
            
            <Card.Content>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green"></div>
                </div>
              ) : (
                <Table
                  columns={columns}
                  data={filteredPlayers}
                  actions={actions}
                />
              )}
            </Card.Content>
          </Card>
        </motion.div>

        {/* Top Scorers - Ranking de Goleadores */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-6"
        >
          <Card>
            <Card.Header className="flex items-center justify-between">
              <div>
                <Card.Title className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Ranking de Goleadores
                </Card.Title>
                <Card.Description>Top 10 mejores anotadores</Card.Description>
              </div>
              <Badge variant="primary" className="text-xs">
                {goleadores.reduce((sum, g) => sum + (g.goles || 0), 0)} goles
              </Badge>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-2">
                {goleadores.length > 0 ? (
                  goleadores.map((goleador, index) => (
                    <div 
                      key={goleador.id || index} 
                      className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer group"
                      onClick={() => navigate(`/jugadores/${goleador.id}`)}
                    >
                      <div className="flex items-center space-x-3">
                        {/* Posición con medallas para top 3 */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' :
                          index === 1 ? 'bg-gray-400/20 text-gray-400 border border-gray-400/50' :
                          index === 2 ? 'bg-orange-600/20 text-orange-400 border border-orange-600/50' :
                          'bg-white/10 text-white/60'
                        }`}>
                          {index < 3 ? (
                            <Trophy className="w-4 h-4" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        
                        {/* Foto o inicial */}
                        {goleador.fotoUrl ? (
                          <img 
                            src={goleador.fotoUrl} 
                            alt={goleador.jugadorNombre}
                            className="w-10 h-10 rounded-full object-cover border border-white/10"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">
                              {goleador.jugadorNombre?.charAt(0) || 'J'}
                            </span>
                          </div>
                        )}
                        
                        {/* Nombre y equipo */}
                        <div>
                          <h4 className="font-medium text-white group-hover:text-neon-green transition-colors">
                            {goleador.jugadorNombre}
                          </h4>
                          <p className="text-xs text-white/60">
                            {goleador.equipoNombre}
                          </p>
                        </div>
                      </div>
                      
                      {/* Stats de goles */}
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <Target className="w-4 h-4 text-neon-green" />
                          <span className="font-bold text-xl text-white">{goleador.goles || 0}</span>
                        </div>
                        <p className="text-xs text-white/40">
                          {goleador.partidosJugados || 0} partidos
                          {goleador.partidosJugados > 0 && (
                            <span className="ml-1 text-neon-green">
                              ({(goleador.goles / goleador.partidosJugados).toFixed(2)} x p)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Target className="w-12 h-12 text-white/20 mx-auto mb-3" />
                    <p className="text-white/60">No hay goleadores registrados</p>
                    <p className="text-white/40 text-sm mt-1">
                      Los goles se contabilizarán automáticamente
                    </p>
                  </div>
                )}
              </div>
              
              {/* Ver todos los goleadores */}
              {goleadores.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <button 
                    className="w-full flex items-center justify-center gap-2 text-sm text-white/60 hover:text-neon-green transition-colors"
                    onClick={() => navigate('/historicos?tab=goleadores')}
                  >
                    Ver ranking histórico completo
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </Card.Content>
          </Card>

          {/* Stats by Position */}
          <Card className="mt-6">
            <Card.Header>
              <Card.Title>Por Posición</Card.Title>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                {[
                  { position: 'Delantero', count: 2, color: 'from-neon-green to-green-500' },
                  { position: 'Centrocampista', count: 2, color: 'from-electric-blue to-blue-500' },
                  { position: 'Defensa', count: 2, color: 'from-purple-500 to-pink-500' },
                  { position: 'Portero', count: 1, color: 'from-yellow-500 to-orange-500' }
                ].map((pos) => (
                  <div key={pos.position} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 bg-gradient-to-br ${pos.color} rounded-lg flex items-center justify-center`}>
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white/80">{pos.position}</span>
                    </div>
                    <span className="font-medium text-white">{pos.count}</span>
                  </div>
                ))}
              </div>
            </Card.Content>
          </Card>
        </motion.div>
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Eliminar Jugador"
        size="sm"
      >
        <Modal.Body>
          <div className="space-y-4">
            <p className="text-white/80">
              ¿Estás seguro que deseas eliminar al jugador <strong>{selectedPlayer?.nombres} {selectedPlayer?.apellidos}</strong>?
            </p>
            <p className="text-sm text-red-400">
              Esta acción no se puede deshacer y se eliminarán todas las estadísticas asociadas.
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
            onClick={handleDeletePlayer}
          >
            Eliminar Jugador
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    injured: { variant: 'warning', label: 'Lesionado' },
    suspended: { variant: 'danger', label: 'Suspendido' },
    inactive: { variant: 'default', label: 'Inactivo' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default JugadoresList
