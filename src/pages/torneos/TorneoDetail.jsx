import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Trophy, Users, Calendar, Target, Edit, Plus, Play, Eye } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'

const TorneoDetail = () => {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(0)

  // Mock data - en producción vendría de la API
  const tournament = {
    id: parseInt(id),
    name: 'Copa Elite 2024',
    category: 'Fútbol 11',
    description: 'El torneo más prestigioso de la región',
    teams: 8,
    minPlayers: 11,
    maxPlayers: 16,
    status: 'active',
    startDate: '2024-03-15',
    endDate: '2024-05-20',
    currentPhase: 'Fase de Grupos',
    prize: 'Copa + $500.000',
    rules: 'Formato de liga seguido de eliminatorias directas'
  }

  const teams = [
    { id: 1, name: 'FC Elite', players: 14, points: 12, matches: 4, wins: 4, draws: 0, losses: 0 },
    { id: 2, name: 'Real FC', players: 15, points: 9, matches: 4, wins: 3, draws: 0, losses: 1 },
    { id: 3, name: 'Atlético Junior', players: 13, points: 6, matches: 4, wins: 2, draws: 0, losses: 2 },
    { id: 4, name: 'Deportivo Cali', players: 16, points: 3, matches: 4, wins: 1, draws: 0, losses: 3 },
  ]

  const matches = [
    { id: 1, home: 'FC Elite', away: 'Real FC', score: '2-1', date: '2024-03-15', status: 'finalizado', phase: 'Fase de Grupos' },
    { id: 2, home: 'Atlético Junior', away: 'Deportivo Cali', score: '0-0', date: '2024-03-16', status: 'en-juego', phase: 'Fase de Grupos' },
    { id: 3, home: 'Real FC', away: 'Atlético Junior', score: '3-2', date: '2024-03-17', status: 'programado', phase: 'Fase de Grupos' },
  ]

  const phases = [
    { name: 'Fase de Grupos', status: 'active', startDate: '2024-03-15', endDate: '2024-04-15' },
    { name: 'Cuartos de Final', status: 'pending', startDate: '2024-04-20', endDate: '2024-04-25' },
    { name: 'Semifinales', status: 'pending', startDate: '2024-04-27', endDate: '2024-04-30' },
    { name: 'Final', status: 'pending', startDate: '2024-05-15', endDate: '2024-05-20' },
  ]

  const statistics = {
    totalMatches: 12,
    playedMatches: 8,
    totalGoals: 28,
    averageGoals: 2.3,
    yellowCards: 15,
    redCards: 2
  }

  const tabs = [
    {
      label: 'Información',
      content: (
        <Tabs.Panel>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <Card.Header>
                <Card.Title>Detalles del Torneo</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-white/60">Categoría</p>
                    <p className="font-medium text-white">{tournament.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Descripción</p>
                    <p className="text-white/80">{tournament.description}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Reglas</p>
                    <p className="text-white/80">{tournament.rules}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Premio</p>
                    <p className="font-medium text-neon-green">{tournament.prize}</p>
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
                    <span className="text-white/60">Equipos Participantes</span>
                    <span className="font-medium text-white">{tournament.teams}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Jugadores por Equipo</span>
                    <span className="font-medium text-white">{tournament.minPlayers}-{tournament.maxPlayers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Fecha de Inicio</span>
                    <span className="font-medium text-white">{tournament.startDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Fecha de Fin</span>
                    <span className="font-medium text-white">{tournament.endDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Estado</span>
                    <StatusBadge status={tournament.status} />
                  </div>
                </div>
              </Card.Content>
            </Card>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Fases',
      content: (
        <Tabs.Panel>
          <div className="space-y-4">
            {phases.map((phase, index) => (
              <Card key={phase.name} className={`${phase.status === 'active' ? 'animate-glow' : ''}`}>
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      phase.status === 'active' 
                        ? 'bg-gradient-to-br from-neon-green to-green-500' 
                        : phase.status === 'completed'
                        ? 'bg-gradient-to-br from-electric-blue to-blue-500'
                        : 'bg-white/10'
                    }`}>
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-white">{phase.name}</h4>
                      <p className="text-sm text-white/60">{phase.startDate} - {phase.endDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <StatusBadge status={phase.status} />
                    {phase.status === 'active' && (
                      <Button variant="outline" size="sm" icon={Play}>
                        Iniciar
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Grupos',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Tabla de Posiciones</h3>
              <Button icon={Plus}>
                Agregar Equipo
              </Button>
            </div>
            
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="px-4 py-3 text-left text-sm font-medium text-white/80">Pos</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-white/80">Equipo</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-white/80">PJ</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-white/80">G</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-white/80">E</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-white/80">P</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-white/80">Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teams.map((team, index) => (
                      <tr key={team.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-sm">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                            index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                            index === 1 ? 'bg-gray-400/20 text-gray-400' :
                            index === 2 ? 'bg-orange-600/20 text-orange-400' :
                            'bg-white/10 text-white/60'
                          }`}>
                            {index + 1}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div>
                            <p className="font-medium text-white">{team.name}</p>
                            <p className="text-xs text-white/60">{team.players} jugadores</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-center text-white/80">{team.matches}</td>
                        <td className="px-4 py-3 text-sm text-center text-white/80">{team.wins}</td>
                        <td className="px-4 py-3 text-sm text-center text-white/80">{team.draws}</td>
                        <td className="px-4 py-3 text-sm text-center text-white/80">{team.losses}</td>
                        <td className="px-4 py-3 text-sm text-center font-bold text-neon-green">{team.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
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
              <Button icon={Plus}>
                Nuevo Partido
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matches.map((match) => (
                <Card key={match.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <StatusBadge status={match.status} />
                      <span className="text-xs text-white/60">{match.phase}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-right flex-1">
                        <p className="font-medium text-white text-sm">{match.home}</p>
                      </div>
                      <div className="px-4">
                        <p className="font-bold text-neon-green text-xl">{match.score}</p>
                      </div>
                      <div className="text-left flex-1">
                        <p className="font-medium text-white text-sm">{match.away}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="text-xs text-white/60">{match.date}</span>
                      <Button variant="ghost" size="sm" icon={Eye}>
                        Ver
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Estadísticas',
      content: (
        <Tabs.Panel>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.totalMatches}</h3>
                <p className="text-white/60 text-sm">Total de Partidos</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.totalGoals}</h3>
                <p className="text-white/60 text-sm">Total de Goles</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.averageGoals}</h3>
                <p className="text-white/60 text-sm">Promedio de Goles</p>
              </div>
            </Card>
          </div>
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
          <Link to="/torneos">
            <Button variant="ghost" icon={ArrowLeft}>
              Volver
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{tournament.name}</h1>
            <div className="flex items-center space-x-4">
              <StatusBadge status={tournament.status} />
              <span className="text-white/60 text-sm">{tournament.category}</span>
              <span className="text-white/60 text-sm">{tournament.currentPhase}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" icon={Edit}>
            Editar
          </Button>
          <Button icon={Play}>
            Iniciar Fase
          </Button>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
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
    pending: { variant: 'warning', label: 'Pendiente' },
    completed: { variant: 'info', label: 'Finalizado' },
    'en-juego': { variant: 'neon', label: 'En Juego' },
    programado: { variant: 'default', label: 'Programado' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default TorneoDetail
