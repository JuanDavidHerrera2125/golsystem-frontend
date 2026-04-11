import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, MapPin, Clock, Edit, Target, Trophy, Users, Activity, Pause, Play } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'

const PartidoDetail = () => {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(0)
  const [isLive, setIsLive] = useState(false)

  // Mock data - en producción vendría de la API
  const match = {
    id: parseInt(id),
    home: 'FC Elite',
    away: 'Real FC',
    score: '2-1',
    date: '2024-03-15',
    time: '15:00',
    tournament: 'Copa Elite 2024',
    phase: 'Fase de Grupos',
    status: 'en-juego',
    stadium: 'Estadio El Campín',
    minute: 35,
    homeGoals: 2,
    awayGoals: 1,
    possession: { home: 58, away: 42 },
    shots: { home: 12, away: 8 },
    shotsOnTarget: { home: 6, away: 3 },
    corners: { home: 4, away: 2 },
    fouls: { home: 8, away: 10 },
    yellowCards: { home: 2, away: 3 },
    redCards: { home: 0, away: 0 }
  }

  const events = [
    { id: 1, minute: 23, team: 'home', type: 'goal', player: 'Carlos Rodríguez', description: 'Gol de Carlos Rodríguez' },
    { id: 2, minute: 35, team: 'home', type: 'yellow-card', player: 'Diego Martínez', description: 'Tarjeta amarilla para Diego Martínez' },
    { id: 3, minute: 45, team: 'away', type: 'goal', player: 'Juan García', description: 'Gol de Juan García' },
    { id: 4, minute: 67, team: 'home', type: 'goal', player: 'Diego Martínez', description: 'Gol de Diego Martínez' },
    { id: 5, minute: 70, team: 'away', type: 'yellow-card', player: 'Pedro López', description: 'Tarjeta amarilla para Pedro López' }
  ]

  const lineup = {
    home: [
      { number: 1, name: 'Pedro López', position: 'POR' },
      { number: 2, name: 'Luis Hernández', position: 'DEF' },
      { number: 3, name: 'Carlos Silva', position: 'DEF' },
      { number: 4, name: 'Juan García', position: 'DEF' },
      { number: 5, name: 'Miguel Ángel', position: 'MED' },
      { number: 6, name: 'Diego Martínez', position: 'MED' },
      { number: 7, name: 'Roberto Silva', position: 'MED' },
      { number: 8, name: 'Andrés Torres', position: 'MED' },
      { number: 9, name: 'Luis Fernando', position: 'DEL' },
      { number: 10, name: 'Carlos Rodríguez', position: 'DEL' },
      { number: 11, name: 'Javier Pérez', position: 'DEL' }
    ],
    away: [
      { number: 1, name: 'Antonio Gómez', position: 'POR' },
      { number: 2, name: 'Felipe Rodríguez', position: 'DEF' },
      { number: 3, name: 'Manuel Torres', position: 'DEF' },
      { number: 4, name: 'Santiago López', position: 'DEF' },
      { number: 5, name: 'Diego Hernández', position: 'MED' },
      { number: 6, name: 'Carlos Martínez', position: 'MED' },
      { number: 7, name: 'Juan Silva', position: 'MED' },
      { number: 8, name: 'Pedro García', position: 'MED' },
      { number: 9, name: 'Luis Martínez', position: 'DEL' },
      { number: 10, name: 'Andrés García', position: 'DEL' },
      { number: 11, name: 'Felipe Torres', position: 'DEL' }
    ]
  }

  const statistics = [
    { label: 'Posesión', home: match.possession.home, away: match.possession.away, type: 'percentage' },
    { label: 'Tiros', home: match.shots.home, away: match.shots.away, type: 'number' },
    { label: 'Tiros al Arco', home: match.shotsOnTarget.home, away: match.shotsOnTarget.away, type: 'number' },
    { label: 'Corners', home: match.corners.home, away: match.corners.away, type: 'number' },
    { label: 'Faltas', home: match.fouls.home, away: match.fouls.away, type: 'number' },
    { label: 'Tarjetas Amarillas', home: match.yellowCards.home, away: match.yellowCards.away, type: 'number' },
    { label: 'Tarjetas Rojas', home: match.redCards.home, away: match.redCards.away, type: 'number' }
  ]

  const tabs = [
    {
      label: 'En Vivo',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            {/* Live Score */}
            <Card className="animate-glow border-2 border-neon-green/20">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse"></div>
                    <Badge variant="neon">EN VIVO</Badge>
                    <span className="text-white/60 text-sm">Minuto {match.minute}'</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" icon={Pause}>
                      Pausar
                    </Button>
                    <Button variant="outline" size="sm" icon={Edit}>
                      Editar
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-right flex-1">
                    <p className="font-bold text-2xl text-white">{match.home}</p>
                  </div>
                  <div className="px-8">
                    <p className="font-bold text-5xl text-neon-green">{match.score}</p>
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-bold text-2xl text-white">{match.away}</p>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-white/60 text-sm">{match.tournament}</span>
                  <span className="text-white/60 text-sm">{match.stadium}</span>
                </div>
              </div>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" className="h-20 flex-col space-y-2" icon={Target}>
                <span className="text-sm">Gol Local</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col space-y-2" icon={Target}>
                <span className="text-sm">Gol Visita</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col space-y-2">
                <span className="text-sm">Tarjeta Amarilla</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col space-y-2">
                <span className="text-sm">Tarjeta Roja</span>
              </Button>
            </div>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Eventos',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Timeline del Partido</h3>
              <Button icon={Plus}>
                Agregar Evento
              </Button>
            </div>
            
            <div className="space-y-3">
              {events.map((event) => (
                <Card key={event.id} className="hover:bg-white/5 transition-colors">
                  <div className="p-4">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          event.type === 'goal' ? 'bg-neon-green/20' :
                          event.type === 'yellow-card' ? 'bg-yellow-500/20' :
                          event.type === 'red-card' ? 'bg-red-500/20' :
                          'bg-white/10'
                        }`}>
                          {event.type === 'goal' && <Target className="w-5 h-5 text-neon-green" />}
                          {event.type === 'yellow-card' && <div className="w-5 h-5 bg-yellow-400 rounded"></div>}
                          {event.type === 'red-card' && <div className="w-5 h-5 bg-red-400 rounded"></div>}
                        </div>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="font-bold text-neon-green">{event.minute}'</span>
                          <Badge variant={
                            event.team === 'home' ? 'success' : 'info'
                          }>
                            {event.team === 'home' ? match.home : match.away}
                          </Badge>
                        </div>
                        <p className="text-white/80">{event.description}</p>
                      </div>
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
      label: 'Alineación',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Alineaciones</h3>
              <Button icon={Edit}>
                Editar Alineación
              </Button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Home Team */}
              <Card>
                <Card.Header>
                  <Card.Title>{match.home}</Card.Title>
                  <Card.Description>Alineación titular</Card.Description>
                </Card.Header>
                <Card.Content>
                  <div className="space-y-2">
                    {lineup.home.map((player) => (
                      <div key={player.number} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-xs">{player.number}</span>
                          </div>
                          <div>
                            <p className="font-medium text-white text-sm">{player.name}</p>
                            <p className="text-xs text-white/60">{player.position}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card.Content>
              </Card>

              {/* Away Team */}
              <Card>
                <Card.Header>
                  <Card.Title>{match.away}</Card.Title>
                  <Card.Description>Alineación titular</Card.Description>
                </Card.Header>
                <Card.Content>
                  <div className="space-y-2">
                    {lineup.away.map((player) => (
                      <div key={player.number} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-electric-blue to-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-xs">{player.number}</span>
                          </div>
                          <div>
                            <p className="font-medium text-white text-sm">{player.name}</p>
                            <p className="text-xs text-white/60">{player.position}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card.Content>
              </Card>
            </div>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Estadísticas',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Estadísticas del Partido</h3>
            </div>
            
            <div className="space-y-4">
              {statistics.map((stat) => (
                <Card key={stat.label}>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-white/80 text-sm">{stat.label}</span>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right flex-1">
                        <p className="font-bold text-lg text-white">{stat.home}</p>
                      </div>
                      
                      <div className="flex-1">
                        <div className="w-full bg-white/10 rounded-full h-3">
                          <div className="flex h-3 rounded-full overflow-hidden">
                            <div 
                              className="bg-neon-green" 
                              style={{ width: `${(stat.home / (stat.home + stat.away)) * 100}%` }}
                            ></div>
                            <div 
                              className="bg-electric-blue" 
                              style={{ width: `${(stat.away / (stat.home + stat.away)) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-left flex-1">
                        <p className="font-bold text-lg text-white">{stat.away}</p>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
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
          <Link to="/partidos">
            <Button variant="ghost" icon={ArrowLeft}>
              Volver
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{match.home} vs {match.away}</h1>
            <div className="flex items-center space-x-4">
              <StatusBadge status={match.status} />
              <span className="text-white/60 text-sm">{match.tournament}</span>
              <span className="text-white/60 text-sm flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {match.date} · {match.time}
              </span>
              <span className="text-white/60 text-sm flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {match.stadium}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" icon={Edit}>
            Editar Partido
          </Button>
          {match.status === 'en-juego' && (
            <Button icon={Pause}>
              Finalizar Partido
            </Button>
          )}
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
              <Target className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{match.homeGoals}</h3>
            <p className="text-white/60 text-sm">Goles Local</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Target className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{match.awayGoals}</h3>
            <p className="text-white/60 text-sm">Goles Visita</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{match.minute}</h3>
            <p className="text-white/60 text-sm">Minuto</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">22</h3>
            <p className="text-white/60 text-sm">Jugadores</p>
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
    'en-juego': { variant: 'neon', label: 'En Juego' },
    'finalizado': { variant: 'info', label: 'Finalizado' },
    'programado': { variant: 'warning', label: 'Programado' },
    'suspendido': { variant: 'danger', label: 'Suspendido' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default PartidoDetail
