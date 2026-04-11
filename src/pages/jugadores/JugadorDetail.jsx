import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, User, Calendar, Phone, Mail, MapPin, Target, Edit, Trophy, Activity } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'

const JugadorDetail = () => {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(0)

  // Mock data - en producción vendría de la API
  const player = {
    id: parseInt(id),
    firstName: 'Carlos',
    lastName: 'Rodríguez',
    position: 'Delantero',
    number: 10,
    age: 25,
    email: 'carlos.rodriguez@email.com',
    phone: '3001234567',
    city: 'Bogotá',
    team: 'FC Elite',
    height: '175',
    weight: '70',
    dominantFoot: 'derecho',
    notes: 'Jugador rápido con gran técnica y visión de juego',
    status: 'active',
    joinedDate: '2023-01-15'
  }

  const statistics = {
    matches: 15,
    goals: 12,
    assists: 5,
    yellowCards: 2,
    redCards: 0,
    minutesPlayed: 1200,
    averageRating: 8.5
  }

  const recentMatches = [
    { id: 1, opponent: 'Real FC', result: 'Victoria', score: '2-1', goals: 1, assists: 0, rating: 8.5, date: '2024-03-15' },
    { id: 2, opponent: 'Atlético Junior', result: 'Victoria', score: '3-0', goals: 2, assists: 1, rating: 9.0, date: '2024-03-10' },
    { id: 3, opponent: 'Deportivo Cali', result: 'Derrota', score: '1-2', goals: 0, assists: 1, rating: 7.5, date: '2024-03-05' },
    { id: 4, opponent: 'Millonarios', result: 'Victoria', score: '4-2', goals: 1, assists: 2, rating: 8.8, date: '2024-02-28' },
  ]

  const achievements = [
    { title: 'Goleador del Mes', tournament: 'Copa Elite 2024', date: '2024-03-01' },
    { title: 'Mejor Jugador', tournament: 'Liga Juvenil', date: '2023-12-15' },
    { title: 'Debut Profesional', tournament: 'Copa Elite 2023', date: '2023-01-15' }
  ]

  const tabs = [
    {
      label: 'Información',
      content: (
        <Tabs.Panel>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <Card.Header>
                <Card.Title>Datos Personales</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-white/60">Nombre Completo</p>
                    <p className="font-medium text-white">{player.firstName} {player.lastName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Edad</p>
                    <p className="font-medium text-white">{player.age} años</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Email</p>
                    <p className="font-medium text-white flex items-center">
                      <Mail className="w-4 h-4 mr-2" />
                      {player.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Teléfono</p>
                    <p className="font-medium text-white flex items-center">
                      <Phone className="w-4 h-4 mr-2" />
                      {player.phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Ciudad</p>
                    <p className="font-medium text-white flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      {player.city}
                    </p>
                  </div>
                </div>
              </Card.Content>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title>Información Deportiva</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-white/60">Posición</p>
                    <p className="font-medium text-white">{player.position}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Número</p>
                    <p className="font-medium text-white">#{player.number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Equipo Actual</p>
                    <p className="font-medium text-white">{player.team}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Fecha de Ingreso</p>
                    <p className="font-medium text-white flex items-center">
                      <Calendar className="w-4 h-4 mr-2" />
                      {player.joinedDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Estado</p>
                    <StatusBadge status={player.status} />
                  </div>
                </div>
              </Card.Content>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title>Características Físicas</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-white/60">Altura</p>
                    <p className="font-medium text-white">{player.height} cm</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Peso</p>
                    <p className="font-medium text-white">{player.weight} kg</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60">Pie Dominante</p>
                    <p className="font-medium text-white capitalize">{player.dominantFoot}</p>
                  </div>
                </div>
              </Card.Content>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title>Notas</Card.Title>
              </Card.Header>
              <Card.Content>
                <p className="text-white/80">{player.notes}</p>
              </Card.Content>
            </Card>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Estadísticas',
      content: (
        <Tabs.Panel>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-neon-green to-green-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.goals}</h3>
                <p className="text-white/60 text-sm">Goles</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.assists}</h3>
                <p className="text-white/60 text-sm">Asistencias</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.matches}</h3>
                <p className="text-white/60 text-sm">Partidos</p>
              </div>
            </Card>
            
            <Card>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{statistics.averageRating}</h3>
                <p className="text-white/60 text-sm">Calificación</p>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <Card.Header>
                <Card.Title>Estadísticas Generales</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-white/60">Partidos Jugados</span>
                    <span className="font-medium text-white">{statistics.matches}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Minutos Jugados</span>
                    <span className="font-medium text-white">{statistics.minutesPlayed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Goles</span>
                    <span className="font-medium text-neon-green">{statistics.goals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Asistencias</span>
                    <span className="font-medium text-electric-blue">{statistics.assists}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Tarjetas Amarillas</span>
                    <span className="font-medium text-yellow-400">{statistics.yellowCards}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Tarjetas Rojas</span>
                    <span className="font-medium text-red-400">{statistics.redCards}</span>
                  </div>
                </div>
              </Card.Content>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title>Rendimiento</Card.Title>
              </Card.Header>
              <Card.Content>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-white/60">Promedio de Gol</span>
                      <span className="font-medium text-white">{(statistics.goals / statistics.matches).toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-neon-green h-2 rounded-full" style={{ width: '80%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-white/60">Promedio de Asistencia</span>
                      <span className="font-medium text-white">{(statistics.assists / statistics.matches).toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-electric-blue h-2 rounded-full" style={{ width: '33%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-white/60">Calificación Promedio</span>
                      <span className="font-medium text-white">{statistics.averageRating}/10</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                </div>
              </Card.Content>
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
              <h3 className="text-xl font-bold text-white">Partidos Recientes</h3>
            </div>
            
            <div className="space-y-4">
              {recentMatches.map((match) => (
                <Card key={match.id} className="hover:bg-white/5 transition-colors">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${
                          match.result === 'Victoria' ? 'bg-green-500' : 
                          match.result === 'Derrota' ? 'bg-red-500' : 
                          'bg-yellow-500'
                        }`}></div>
                        <div>
                          <p className="font-medium text-white">{player.team} vs {match.opponent}</p>
                          <p className="text-sm text-white/60">{match.date}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <p className={`font-bold text-lg ${
                            match.result === 'Victoria' ? 'text-green-400' : 
                            match.result === 'Derrota' ? 'text-red-400' : 
                            'text-yellow-400'
                          }`}>
                            {match.score}
                          </p>
                          <p className="text-xs text-white/60">Resultado</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-bold text-neon-green">{match.goals}</p>
                          <p className="text-xs text-white/60">Goles</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-bold text-electric-blue">{match.assists}</p>
                          <p className="text-xs text-white/60">Asist.</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-bold text-purple-400">{match.rating}</p>
                          <p className="text-xs text-white/60">Calif.</p>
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
      label: 'Logros',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Logros y Reconocimientos</h3>
            </div>
            
            <div className="space-y-4">
              {achievements.map((achievement, index) => (
                <Card key={index} className="hover:bg-white/5 transition-colors">
                  <div className="p-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                        <Trophy className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-white">{achievement.title}</h4>
                        <p className="text-sm text-white/60">{achievement.tournament}</p>
                        <p className="text-xs text-white/40">{achievement.date}</p>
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
          <Link to="/jugadores">
            <Button variant="ghost" icon={ArrowLeft}>
              Volver
            </Button>
          </Link>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">{player.number}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{player.firstName} {player.lastName}</h1>
              <div className="flex items-center space-x-4">
                <StatusBadge status={player.status} />
                <span className="text-white/60 text-sm">{player.position} · #{player.number}</span>
                <span className="text-white/60 text-sm">{player.team}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" icon={Edit}>
            Editar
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
              <Target className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{statistics.goals}</h3>
            <p className="text-white/60 text-sm">Goles</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-electric-blue to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{statistics.assists}</h3>
            <p className="text-white/60 text-sm">Asistencias</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{statistics.matches}</h3>
            <p className="text-white/60 text-sm">Partidos</p>
          </div>
        </Card>
        
        <Card>
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{statistics.averageRating}</h3>
            <p className="text-white/60 text-sm">Calificación</p>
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

export default JugadorDetail
