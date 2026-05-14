import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, MapPin, Clock, Edit, Target, Trophy, Users, Activity, Pause, Play } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import LineupField from '../../components/shared/LineupField'
import { matchService } from '../../services/matchService'

const PartidoDetail = () => {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(0)
  const [isLive, setIsLive] = useState(false)
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (id === 'preview') {
      // Mock Data for UI Preview when DB is empty
      setMatch({
        id: 'preview',
        home: 'Equipo Local (Preview)',
        away: 'Equipo Visitante (Preview)',
        tourneo: { nombre: 'Torneo de Exhibición' },
        tournament: 'Torneo de Exhibición',
        stadium: 'Estadio Principal',
        date: new Date().toLocaleDateString(),
        time: '20:00',
        status: 'en-juego',
        estado: 'EN_CURSO',
        homeGoals: 2,
        awayGoals: 1,
        golesLocal: 2,
        golesVisitante: 1,
        minute: 65,
        alineaciones: null, // Will trigger our amazing fallback LineupField
        eventos: [
          { id: 1, type: 'goal', minute: 15, team: 'home', description: '¡Golazo desde fuera del área!' },
          { id: 2, type: 'yellow-card', minute: 32, team: 'away', description: 'Falta táctica en el mediocampo' },
          { id: 3, type: 'goal', minute: 45, team: 'home', description: 'Gol de penal justo antes del descanso' },
          { id: 4, type: 'goal', minute: 60, team: 'away', description: 'Descuento con un remate de cabeza' }
        ]
      })
      setLoading(false)
      return
    }

    const fetchMatch = async () => {
      try {
        setLoading(true)
        const data = await matchService.getById(id)
        setMatch(data)
      } catch (err) {
        setError('Error al cargar los datos del partido')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchMatch()
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white">Cargando...</div>
      </div>
    )
  }

  if (error || !match) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-400">{error || 'Partido no encontrado'}</div>
      </div>
    )
  }

  const events = match.eventos || []
  // Fallback to a mock lineup if the backend does not send 'alineaciones' yet, showcasing the UI
  const lineup = match.alineaciones && match.alineaciones.home.length > 0 ? match.alineaciones : {
    home: [
      { number: 1, name: 'Portero Local', position: 'POR' },
      { number: 2, name: 'Lateral Der.', position: 'DEF-R' },
      { number: 3, name: 'Central Der.', position: 'DEF-RC' },
      { number: 4, name: 'Central Izq.', position: 'DEF-LC' },
      { number: 5, name: 'Lateral Izq.', position: 'DEF-L' },
      { number: 6, name: 'Medio Der.', position: 'MED-R' },
      { number: 8, name: 'Volante Cen.', position: 'MED-C' },
      { number: 10, name: 'Medio Izq.', position: 'MED-L' },
      { number: 7, name: 'Extremo Der.', position: 'DEL-R' },
      { number: 9, name: 'Delantero', position: 'DEL-C' },
      { number: 11, name: 'Extremo Izq.', position: 'DEL-L' },
      { number: 12, name: 'Suplente 1', position: 'POR', isSub: true },
      { number: 13, name: 'Suplente 2', position: 'DEF', isSub: true }
    ],
    away: [
      { number: 1, name: 'Portero Visita', position: 'POR' },
      { number: 2, name: 'Lateral Der.', position: 'DEF-R' },
      { number: 3, name: 'Central Der.', position: 'DEF-RC' },
      { number: 4, name: 'Central Izq.', position: 'DEF-LC' },
      { number: 5, name: 'Lateral Izq.', position: 'DEF-L' },
      { number: 6, name: 'Medio Der.', position: 'MED-R' },
      { number: 8, name: 'Volante Cen.', position: 'MED-C' },
      { number: 10, name: 'Medio Izq.', position: 'MED-L' },
      { number: 7, name: 'Extremo Der.', position: 'DEL-R' },
      { number: 9, name: 'Delantero', position: 'DEL-C' },
      { number: 11, name: 'Extremo Izq.', position: 'DEL-L' },
      { number: 12, name: 'Suplente 1', position: 'POR', isSub: true },
      { number: 13, name: 'Suplente 2', position: 'DEF', isSub: true }
    ]
  }
  const statistics = match.estadisticas || [
    { label: 'Posesión', home: 55, away: 45 },
    { label: 'Tiros a puerta', home: 7, away: 4 },
    { label: 'Tiros totales', home: 12, away: 9 },
    { label: 'Faltas', home: 14, away: 11 },
    { label: 'Tarjetas Amarillas', home: 2, away: 3 },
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
                    <p className="font-bold text-2xl text-white">{match.equipoLocal?.nombre || match.home || 'Local'}</p>
                  </div>
                  <div className="px-8">
                    <p className="font-bold text-5xl text-neon-green">
                      {match.golesLocal !== undefined ? `${match.golesLocal} - ${match.golesVisitante}` : (match.score || '0 - 0')}
                    </p>
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-bold text-2xl text-white">{match.equipoVisitante?.nombre || match.away || 'Visitante'}</p>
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
            
            <div className="flex flex-col items-center">
              <Card className="w-full max-w-4xl p-6 bg-gradient-to-br from-green-900/20 to-black border-2 border-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="relative z-10">
                  <LineupField 
                    homeTeam={match.home} 
                    awayTeam={match.away} 
                    homeLineup={lineup.home} 
                    awayLineup={lineup.away} 
                    compact={false}
                  />
                </div>
              </Card>
              
              <div className="w-full max-w-4xl mt-6">
                <h4 className="text-lg font-bold text-white mb-4">Banquillo de suplentes</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Home Bench */}
                  <Card>
                    <Card.Header>
                      <Card.Title className="text-neon-green">{match.home} (Suplentes)</Card.Title>
                    </Card.Header>
                    <Card.Content>
                      <div className="space-y-2">
                        {lineup.home.filter?.(p => p.isSub)?.map((player) => (
                          <div key={player.number} className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 flex items-center justify-center font-bold text-xs text-white/50 border border-white/20 rounded-full">
                                {player.number}
                              </div>
                              <div>
                                <p className="font-medium text-white/80 text-sm">{player.name || 'Suplente'}</p>
                                <p className="text-xs text-white/50">{player.position}</p>
                              </div>
                            </div>
                          </div>
                        )) || <p className="text-white/40 text-sm italic">Sin suplentes registrados</p>}
                      </div>
                    </Card.Content>
                  </Card>

                  {/* Away Bench */}
                  <Card>
                    <Card.Header>
                      <Card.Title className="text-electric-blue">{match.away} (Suplentes)</Card.Title>
                    </Card.Header>
                    <Card.Content>
                      <div className="space-y-2">
                        {lineup.away.filter?.(p => p.isSub)?.map((player) => (
                          <div key={player.number} className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 flex items-center justify-center font-bold text-xs text-white/50 border border-white/20 rounded-full">
                                {player.number}
                              </div>
                              <div>
                                <p className="font-medium text-white/80 text-sm">{player.name || 'Suplente'}</p>
                                <p className="text-xs text-white/50">{player.position}</p>
                              </div>
                            </div>
                          </div>
                        )) || <p className="text-white/40 text-sm italic">Sin suplentes registrados</p>}
                      </div>
                    </Card.Content>
                  </Card>
                </div>
              </div>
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
            <h1 className="text-3xl font-bold text-white mb-2">
              {match.equipoLocal?.nombre || match.home || 'Local'} vs {match.equipoVisitante?.nombre || match.away || 'Visitante'}
            </h1>
            <div className="flex items-center space-x-4">
              <StatusBadge status={match.estado?.toLowerCase() || match.status || 'programado'} />
              <span className="text-white/60 text-sm">{match.torneo?.nombre || match.tournament || 'Torneo'}</span>
              <span className="text-white/60 text-sm flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {match.fecha ? new Date(match.fecha).toLocaleString() : (match.date ? `${match.date} · ${match.time}` : 'Fecha no definida')}
              </span>
              <span className="text-white/60 text-sm flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {match.stadium || 'Estadio Principal'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" icon={Edit}>
            Editar Partido
          </Button>
          {(match.estado === 'EN_CURSO' || match.status === 'en-juego') && (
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
            <h3 className="text-2xl font-bold text-white mb-1">{match.golesLocal ?? match.homeGoals ?? 0}</h3>
            <p className="text-white/60 text-sm">Goles Local</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Target className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{match.golesVisitante ?? match.awayGoals ?? 0}</h3>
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
