import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Trophy, Users, Calendar, TrendingUp, Star, Target, Activity, AlertCircle } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { tournamentService } from '../../services/tournamentService'
import { teamService } from '../../services/teamService'
import { playerService } from '../../services/playerService'
import { matchService } from '../../services/matchService'
import { historicalService } from '../../services/historicalService'

const Dashboard = () => {
  const [stats, setStats] = useState({
    tournaments: { total: 0, active: 0, configuration: 0, finished: 0 },
    teams: { total: 0 },
    players: { total: 0 },
    matches: { today: 0 }
  })
  const [recentTournaments, setRecentTournaments] = useState([])
  const [topScorers, setTopScorers] = useState([])
  const [recentMatches, setRecentMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)

      // Load all data in parallel including historical top scorers
      const [tournaments, activeTournaments, configTournaments, teams, players, matches, historicalScorers] = await Promise.all([
        tournamentService.getAll(),
        tournamentService.getInProgress(),
        tournamentService.getInConfiguration(),
        teamService.getAll(),
        playerService.getAll(),
        matchService.getAll(),
        historicalService.getTopScorers().catch(() => []) // Fallback to empty array if endpoint fails
      ])

      setStats({
        tournaments: {
          total: tournaments.length,
          active: activeTournaments.length,
          configuration: configTournaments.length,
          finished: tournaments.filter(t => t.estado === 'FINALIZADO').length
        },
        teams: { total: teams.length },
        players: { total: players.length },
        matches: {
          today: matches.filter(m => {
            const matchDate = new Date(m.fechaProgramada).toDateString()
            const today = new Date().toDateString()
            return matchDate === today
          }).length
        }
      })

      // Set recent tournaments (last 3) - teams are loaded via equipoTorneo relationship
      setRecentTournaments(tournaments.slice(0, 3).map(t => ({
        id: t.id,
        name: t.nombre,
        category: t.categoria,
        teams: t.totalEquipos || 0,
        status: t.estado
      })))

      // Use real top scorers from historical service
      const scorers = (historicalScorers || []).slice(0, 5).map((scorer, index) => ({
        rank: index + 1,
        name: scorer.jugador?.nombre || `${scorer.jugador?.nombres || ''} ${scorer.jugador?.apellidos || ''}`.trim() || 'Jugador',
        goals: scorer.goles || 0,
        team: scorer.equipo?.nombre || scorer.equipoNombre || 'Equipo'
      }))
      setTopScorers(scorers)

      // Set recent matches (last 5)
      const recentMatchesData = matches.slice(0, 5).map(m => ({
        id: m.id,
        home: m.equipoLocal?.nombre || 'Equipo Local',
        away: m.equipoVisitante?.nombre || 'Equipo Visitante',
        score: (m.golesLocal !== null && m.golesLocal !== undefined &&
                m.golesVisitante !== null && m.golesVisitante !== undefined)
          ? `${m.golesLocal}-${m.golesVisitante}`
          : 'Pendiente',
        status: m.estado.toLowerCase()
      }))
      setRecentMatches(recentMatchesData)

      setError('')
    } catch (error) {
      setError('Error al cargar los datos del dashboard')
    } finally {
      setLoading(false)
    }
  }

  const statsCards = [
    { 
      title: 'Torneos Activos', 
      value: stats.tournaments.active.toString(), 
      change: `+${stats.tournaments.configuration}`, 
      icon: Trophy, 
      color: 'from-neon-green to-green-500',
      path: '/torneos'
    },
    { 
      title: 'Equipos Totales', 
      value: stats.teams.total.toString(), 
      change: '+0', 
      icon: Users, 
      color: 'from-electric-blue to-blue-500',
      path: '/equipos'
    },
    { 
      title: 'Jugadores', 
      value: stats.players.total.toString(), 
      change: '+0', 
      icon: Target, 
      color: 'from-purple-500 to-pink-500',
      path: '/jugadores'
    },
    { 
      title: 'Partidos Hoy', 
      value: stats.matches.today.toString(), 
      change: '+0', 
      icon: Calendar, 
      color: 'from-yellow-500 to-orange-500',
      path: '/partidos'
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
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-white/60">Bienvenido al sistema de gestión deportiva</p>
        </div>
        
        <Link to="/torneos/crear">
          <Button icon={Plus} className="animate-glow">
            Crear Torneo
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
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-red-400">{error}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={loadDashboardData}>
                Reintentar
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          // Loading skeleton
          [1, 2, 3, 4].map((index) => (
            <div key={index} className="glass-card p-6">
              <div className="animate-pulse">
                <div className="w-12 h-12 bg-gray-600 rounded-xl mb-4"></div>
                <div className="h-8 bg-gray-600 rounded mb-2"></div>
                <div className="h-4 bg-gray-600 rounded w-3/4"></div>
              </div>
            </div>
          ))
        ) : (
          statsCards.map((stat, index) => {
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
          })
        )}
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
    CONFIGURACION: { variant: 'warning', label: 'Configuración' },
    EN_CURSO: { variant: 'success', label: 'En Curso' },
    FINALIZADO: { variant: 'info', label: 'Finalizado' },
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
