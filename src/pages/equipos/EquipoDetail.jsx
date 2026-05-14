import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Users, User, MapPin, Calendar, Trophy, Edit, Plus, Mail, Phone, Shield } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import { teamService } from '../../services/teamService'
import { playerService } from '../../services/playerService'

const EquipoDetail = () => {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(0)
  const [team, setTeam] = useState(null)
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true)
        const data = await teamService.getById(id)
        setTeam(data)
        
        // Cargar jugadores del equipo explícitamente
        try {
          console.log('[EquipoDetail] Cargando jugadores para equipo:', id)
          const jugadoresData = await playerService.getByEquipo(id)
          console.log('[EquipoDetail] Jugadores recibidos:', jugadoresData)
          console.log('[EquipoDetail] Tipo de datos:', typeof jugadoresData)
          if (Array.isArray(jugadoresData)) {
            console.log('[EquipoDetail] Es array, cantidad:', jugadoresData.length)
            setPlayers(jugadoresData)
          } else if (jugadoresData && Array.isArray(jugadoresData.content)) {
            console.log('[EquipoDetail] Es página, cantidad:', jugadoresData.content.length)
            setPlayers(jugadoresData.content)
          } else {
            console.warn('[EquipoDetail] Formato inesperado, usando []')
            setPlayers([])
          }
        } catch (jugadorErr) {
          console.error('[EquipoDetail] Error cargando jugadores:', jugadorErr)
          console.error('[EquipoDetail] Error response:', jugadorErr.response)
          setPlayers([])
        }
      } catch (err) {
        setError('Error al cargar los datos del equipo')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchTeam()
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white">Cargando...</div>
      </div>
    )
  }

  if (error || !team) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-400">{error || 'Equipo no encontrado'}</div>
      </div>
    )
  }

  // Los jugadores ahora se cargan explícitamente via playerService
  const matches = [] // Would need to load from matchService
  const statistics = {} // Would need to load from statistics endpoint

  const tabs = [
    {
      label: 'Información',
      content: (
        <Tabs.Panel>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <Card.Header>
                <Card.Title>Detalles del Equipo</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-white/60">Código del Equipo</p>
                    <p className="font-medium text-white">{team.codigoEquipo}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Nombre</p>
                    <p className="font-medium text-white">{team.nombre}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Estado</p>
                    <StatusBadge status={team.activo ? 'active' : 'inactive'} />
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
                    <span className="text-white/60">Jugadores Registrados</span>
                    <span className="font-medium text-white">{players.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Estado</span>
                    <StatusBadge status={team.activo ? 'active' : 'inactive'} />
                  </div>
                </div>
              </Card.Content>
            </Card>
          </div>

          <Card className="mt-6">
            <Card.Header>
              <Card.Title>Información Adicional</Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  <span className="text-white/80">Las estadísticas y logros estarán disponibles cuando el equipo participe en torneos</span>
                </div>
              </div>
            </Card.Content>
          </Card>
        </Tabs.Panel>
      )
    },
    {
      label: 'Jugadores',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Plantilla Actual</h3>
              <Button icon={Plus}>
                Agregar Jugador
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {players.length > 0 ? players.map((player) => (
                <Card key={player.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">{player.numeroCamiseta}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{player.nombres} {player.apellidos}</h4>
                        <p className="text-sm text-white/60 capitalize">{player.posicion}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/60">Edad</span>
                        <span className="text-white">{player.edad} años</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/60">Estado</span>
                        <span className={player.activo ? 'text-green-400' : 'text-gray-400'}>{player.activo ? 'Activo' : 'Inactivo'}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              )) : (
                <Card className="col-span-full">
                  <div className="p-8 text-center">
                    <p className="text-white/60">No hay jugadores registrados en este equipo</p>
                  </div>
                </Card>
              )}
            </div>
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
              <h3 className="text-xl font-bold text-white">Historial de Partidos</h3>
              <Button icon={Plus}>
                Nuevo Partido
              </Button>
            </div>
            
            <div className="space-y-4">
              {matches.length > 0 ? matches.map((match) => (
                <Card key={match.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-white">{team.nombre}</p>
                        <p className="text-sm text-white/60">Partido</p>
                      </div>
                    </div>
                  </div>
                </Card>
              )) : (
                <Card>
                  <div className="p-8 text-center">
                    <p className="text-white/60">No hay partidos registrados para este equipo</p>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Estadísticas',
      content: (
        <Tabs.Panel>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.wins}</h3>
                <p className="text-white/60 text-sm">Victorias</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.goalsFor}</h3>
                <p className="text-white/60 text-sm">Goles a Favor</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.cleanSheets}</h3>
                <p className="text-white/60 text-sm">Vallas Invictas</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.totalMatches}</h3>
                <p className="text-white/60 text-sm">Partidos Jugados</p>
              </div>
            </Card>
          </div>

          <Card className="mt-6">
            <Card.Header>
              <Card.Title>Estadísticas Detalladas</Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-white">Rendimiento General</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-white/60">Partidos Totales</span>
                      <span className="font-medium text-white">{statistics.totalMatches}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Victorias</span>
                      <span className="font-medium text-green-400">{statistics.wins}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Empates</span>
                      <span className="font-medium text-yellow-400">{statistics.draws}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Derrotas</span>
                      <span className="font-medium text-red-400">{statistics.losses}</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-white">Disciplina</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-white/60">Tarjetas Amarillas</span>
                      <span className="font-medium text-yellow-400">{statistics.yellowCards}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Tarjetas Rojas</span>
                      <span className="font-medium text-red-400">{statistics.redCards}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Goles a Favor</span>
                      <span className="font-medium text-neon-green">{statistics.goalsFor}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Goles en Contra</span>
                      <span className="font-medium text-red-400">{statistics.goalsAgainst}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card.Content>
          </Card>
        </Tabs.Panel>
      )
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
        <div className="flex items-center space-x-4">
          <Link to="/equipos">
            <Button variant="ghost" icon={ArrowLeft}>
              Volver
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{team.nombre}</h1>
            <div className="flex items-center space-x-4">
              <StatusBadge status={team.activo ? 'active' : 'inactive'} />
              <span className="text-white/60 text-sm">Código: {team.codigoEquipo}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Link to={`/equipos/editar/${id}`}>
            <Button variant="outline" icon={Edit}>
              Editar
            </Button>
          </Link>
          <Link to={`/equipos/${id}/jugadores/crear`}>
            <Button icon={Plus}>
              Agregar Jugador
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{players.length}</h3>
            <p className="text-white/60 text-sm">Jugadores</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">-</h3>
            <p className="text-white/60 text-sm">Victorias</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">-</h3>
            <p className="text-white/60 text-sm">Torneos</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">-</h3>
            <p className="text-white/60 text-sm">Puntos</p>
          </div>
        </Card>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Tabs
          tabs={tabs}
          defaultTab={0}
          onChange={(index) => setActiveTab(index)}
        />
      </motion.div>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    inactive: { variant: 'default', label: 'Inactivo' },
    suspended: { variant: 'danger', label: 'Suspendido' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default EquipoDetail
