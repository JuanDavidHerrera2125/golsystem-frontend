import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Users, User, MapPin, Calendar, Trophy, Edit, Plus, Mail, Phone, Shield } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'

const EquipoDetail = () => {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(0)

  // Mock data - en producción vendría de la API
  const team = {
    id: parseInt(id),
    name: 'FC Elite',
    description: 'Equipo profesional con gran trayectoria en torneos locales',
    captain: 'Carlos Rodríguez',
    city: 'Bogotá',
    founded: '2020',
    maxPlayers: 16,
    homeStadium: 'Estadio El Campín',
    colors: 'Azul y Blanco',
    achievements: 'Copa Elite 2023, Liga Juvenil 2022',
    status: 'active',
    tournaments: 2,
    wins: 8,
    losses: 2,
    draws: 0,
    points: 24
  }

  const players = [
    { id: 1, name: 'Carlos Rodríguez', position: 'Delantero', number: 10, age: 25, goals: 12, assists: 5 },
    { id: 2, name: 'Diego Martínez', position: 'Centrocampista', number: 8, age: 28, goals: 5, assists: 8 },
    { id: 3, name: 'Juan García', position: 'Defensa', number: 4, age: 30, goals: 2, assists: 3 },
    { id: 4, name: 'Pedro López', position: 'Portero', number: 1, age: 32, goals: 0, assists: 0 },
    { id: 5, name: 'Luis Hernández', position: 'Defensa', number: 2, age: 27, goals: 1, assists: 2 },
    { id: 6, name: 'Miguel Ángel', position: 'Centrocampista', number: 6, age: 26, goals: 3, assists: 6 },
    { id: 7, name: 'Andrés Torres', position: 'Delantero', number: 9, age: 24, goals: 8, assists: 4 },
    { id: 8, name: 'Roberto Silva', position: 'Centrocampista', number: 7, age: 29, goals: 4, assists: 7 },
  ]

  const matches = [
    { id: 1, opponent: 'Real FC', result: 'Victoria', score: '2-1', date: '2024-03-15', tournament: 'Copa Elite 2024' },
    { id: 2, opponent: 'Atlético Junior', result: 'Victoria', score: '3-0', date: '2024-03-10', tournament: 'Copa Elite 2024' },
    { id: 3, opponent: 'Deportivo Cali', result: 'Derrota', score: '1-2', date: '2024-03-05', tournament: 'Copa Elite 2024' },
    { id: 4, opponent: 'Millonarios', result: 'Victoria', score: '4-2', date: '2024-02-28', tournament: 'Liga Juvenil' },
  ]

  const statistics = {
    totalMatches: 10,
    wins: 8,
    draws: 0,
    losses: 2,
    goalsFor: 24,
    goalsAgainst: 8,
    cleanSheets: 3,
    yellowCards: 12,
    redCards: 1
  }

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
                    <p className="text-sm text-white/60">Descripción</p>
                    <p className="text-white/80">{team.description}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Ciudad</p>
                    <p className="font-medium text-white flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      {team.city}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Estadio Local</p>
                    <p className="font-medium text-white">{team.homeStadium}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Colores</p>
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-blue-500 rounded"></div>
                      <div className="w-6 h-6 bg-white rounded"></div>
                      <span className="text-white/80">{team.colors}</span>
                    </div>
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
                    <span className="text-white/60">Capitán</span>
                    <span className="font-medium text-white">{team.captain}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Año de Fundación</span>
                    <span className="font-medium text-white">{team.founded}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Jugadores Máximos</span>
                    <span className="font-medium text-white">{team.maxPlayers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Jugadores Actuales</span>
                    <span className="font-medium text-white">{players.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Estado</span>
                    <StatusBadge status={team.status} />
                  </div>
                </div>
              </Card.Content>
            </Card>
          </div>

          <Card className="mt-6">
            <Card.Header>
              <Card.Title>Logros y Títulos</Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="space-y-3">
                {team.achievements.split(', ').map((achievement, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="text-white/80">{achievement}</span>
                  </div>
                ))}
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
              {players.map((player) => (
                <Card key={player.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">{player.number}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{player.name}</h4>
                        <p className="text-sm text-white/60">{player.position}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/60">Edad</span>
                        <span className="text-white">{player.age} años</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/60">Goles</span>
                        <span className="text-neon-green font-medium">{player.goals}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/60">Asistencias</span>
                        <span className="text-electric-blue font-medium">{player.assists}</span>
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
              {matches.map((match) => (
                <Card key={match.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${
                          match.result === 'Victoria' ? 'bg-green-500' : 
                          match.result === 'Derrota' ? 'bg-red-500' : 
                          'bg-yellow-500'
                        }`}></div>
                        <div>
                          <p className="font-medium text-white">{team.name} vs {match.opponent}</p>
                          <p className="text-sm text-white/60">{match.tournament}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className={`font-bold text-lg ${
                            match.result === 'Victoria' ? 'text-green-400' : 
                            match.result === 'Derrota' ? 'text-red-400' : 
                            'text-yellow-400'
                          }`}>
                            {match.score}
                          </p>
                          <p className="text-xs text-white/60">{match.date}</p>
                        </div>
                        
                        <Badge variant={
                          match.result === 'Victoria' ? 'success' : 
                          match.result === 'Derrota' ? 'danger' : 
                          'warning'
                        }>
                          {match.result}
                        </Badge>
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
            <h1 className="text-3xl font-bold text-white mb-2">{team.name}</h1>
            <div className="flex items-center space-x-4">
              <StatusBadge status={team.status} />
              <span className="text-white/60 text-sm flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {team.city}
              </span>
              <span className="text-white/60 text-sm flex items-center">
                <User className="w-4 h-4 mr-1" />
                Capitán: {team.captain}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" icon={Edit}>
            Editar
          </Button>
          <Button icon={Plus}>
            Agregar Jugador
          </Button>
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
            <h3 className="text-2xl font-bold text-white mb-1">{team.wins}</h3>
            <p className="text-white/60 text-sm">Victorias</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{team.tournaments}</h3>
            <p className="text-white/60 text-sm">Torneos</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{team.points}</h3>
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
