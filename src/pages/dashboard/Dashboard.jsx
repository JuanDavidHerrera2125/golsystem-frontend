import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Trophy, Users, Calendar, TrendingUp, Star, Target, Activity } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'

const Dashboard = () => {
  const stats = [
    { 
      title: 'Torneos Activos', 
      value: '8', 
      change: '+2', 
      icon: Trophy, 
      color: 'from-neon-green to-green-500',
      path: '/torneos'
    },
    { 
      title: 'Equipos Totales', 
      value: '24', 
      change: '+4', 
      icon: Users, 
      color: 'from-electric-blue to-blue-500',
      path: '/equipos'
    },
    { 
      title: 'Jugadores', 
      value: '286', 
      change: '+12', 
      icon: Target, 
      color: 'from-purple-500 to-pink-500',
      path: '/jugadores'
    },
    { 
      title: 'Partidos Hoy', 
      value: '6', 
      change: '+3', 
      icon: Calendar, 
      color: 'from-yellow-500 to-orange-500',
      path: '/partidos'
    }
  ]

  const recentTournaments = [
    { id: 1, name: 'Copa Elite 2024', category: 'Fútbol 11', teams: 8, status: 'active' },
    { id: 2, name: 'Liga Juvenil', category: 'Fútbol 7', teams: 12, status: 'active' },
    { id: 3, name: 'Torneo Rápido', category: 'Futsal', teams: 6, status: 'pending' },
  ]

  const topScorers = [
    { rank: 1, name: 'Carlos Rodríguez', goals: 12, team: 'FC Elite' },
    { rank: 2, name: 'Diego Martínez', goals: 10, team: 'Real FC' },
    { rank: 3, name: 'Juan García', goals: 8, team: 'Atlético Junior' },
  ]

  const recentMatches = [
    { id: 1, home: 'FC Elite', away: 'Real FC', score: '2-1', status: 'finalizado' },
    { id: 2, home: 'Atlético Junior', away: 'Deportivo Cali', score: '0-0', status: 'en-juego' },
    { id: 3, home: 'Millonarios', away: 'Nacional', score: '3-2', status: 'finalizado' },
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
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-white/60">Bienvenido al sistema de gestión deportiva</p>
        </div>
        
        <Link to="/torneos/crear">
          <Button icon={Plus} className="animate-glow">
            Crear Torneo
          </Button>
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={stat.path}>
                <Card hover className="cursor-pointer group">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <Badge variant="success" className="text-xs">
                      {stat.change}
                    </Badge>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
                  <p className="text-white/60 text-sm">{stat.title}</p>
                </Card>
              </Link>
            </motion.div>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tournaments */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <Card.Header>
              <Card.Title>Torneos Recientes</Card.Title>
              <Card.Description>Últimos torneos creados</Card.Description>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                {recentTournaments.map((tournament) => (
                  <div key={tournament.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{tournament.name}</h4>
                      <p className="text-sm text-white/60">{tournament.category} · {tournament.teams} equipos</p>
                    </div>
                    <StatusBadge status={tournament.status} />
                  </div>
                ))}
              </div>
            </Card.Content>
            
            <Card.Footer>
              <Link to="/torneos">
                <Button variant="ghost" size="sm" className="w-full">
                  Ver todos los torneos
                </Button>
              </Link>
            </Card.Footer>
          </Card>
        </motion.div>

        {/* Top Scorers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <Card.Header>
              <Card.Title>Goleadores</Card.Title>
              <Card.Description>Mejores anotadores del mes</Card.Description>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                {topScorers.map((scorer) => (
                  <div key={scorer.rank} className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      scorer.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                      scorer.rank === 2 ? 'bg-gray-400/20 text-gray-400' :
                      'bg-orange-600/20 text-orange-400'
                    }`}>
                      {scorer.rank}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-white text-sm">{scorer.name}</h4>
                      <p className="text-xs text-white/60">{scorer.team}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-neon-green">{scorer.goals}</p>
                      <p className="text-xs text-white/60">goles</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Content>
            
            <Card.Footer>
              <Link to="/historicos">
                <Button variant="ghost" size="sm" className="w-full">
                  Ver históricos
                </Button>
              </Link>
            </Card.Footer>
          </Card>
        </motion.div>

        {/* Recent Matches */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <Card.Header>
              <Card.Title>Partidos Recientes</Card.Title>
              <Card.Description>Últimos resultados</Card.Description>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                {recentMatches.map((match) => (
                  <div key={match.id} className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <StatusBadge status={match.status} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-right flex-1">
                        <p className="font-medium text-white text-sm">{match.home}</p>
                      </div>
                      <div className="px-3">
                        <p className="font-bold text-neon-green text-lg">{match.score}</p>
                      </div>
                      <div className="text-left flex-1">
                        <p className="font-medium text-white text-sm">{match.away}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Content>
            
            <Card.Footer>
              <Link to="/partidos">
                <Button variant="ghost" size="sm" className="w-full">
                  Ver todos los partidos
                </Button>
              </Link>
            </Card.Footer>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Acciones Rápidas</Card.Title>
            <Card.Description>Operaciones más comunes</Card.Description>
          </Card.Header>
          
          <Card.Content>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to="/torneos/crear">
                <Button variant="outline" className="w-full h-20 flex-col space-y-2">
                  <Trophy className="w-6 h-6" />
                  <span className="text-sm">Nuevo Torneo</span>
                </Button>
              </Link>
              
              <Link to="/equipos/crear">
                <Button variant="outline" className="w-full h-20 flex-col space-y-2">
                  <Users className="w-6 h-6" />
                  <span className="text-sm">Nuevo Equipo</span>
                </Button>
              </Link>
              
              <Link to="/jugadores/crear">
                <Button variant="outline" className="w-full h-20 flex-col space-y-2">
                  <Target className="w-6 h-6" />
                  <span className="text-sm">Nuevo Jugador</span>
                </Button>
              </Link>
              
              <Link to="/partidos">
                <Button variant="outline" className="w-full h-20 flex-col space-y-2">
                  <Calendar className="w-6 h-6" />
                  <span className="text-sm">Ver Partidos</span>
                </Button>
              </Link>
            </div>
          </Card.Content>
        </Card>
      </motion.div>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    pending: { variant: 'warning', label: 'Pendiente' },
    'en-juego': { variant: 'neon', label: 'En Juego' },
    'finalizado': { variant: 'info', label: 'Finalizado' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default Dashboard
