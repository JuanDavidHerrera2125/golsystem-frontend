import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Star, Target, Calendar, Award, TrendingUp, Users, Loader, AlertCircle } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'
import { historicalService } from '../../services/historicalService'

const Historicos = () => {
  const [activeTab, setActiveTab] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [champions, setChampions] = useState([])
  const [topScorers, setTopScorers] = useState([])
  const [bestTeams, setBestTeams] = useState([])
  const [mvpPlayers, setMvpPlayers] = useState([])
  const [statistics, setStatistics] = useState({
    totalTournaments: 0,
    uniqueChampions: 0,
    totalGoals: 0,
    totalMVPs: 0
  })

  useEffect(() => {
    const fetchHistoricalData = async () => {
      try {
        setLoading(true)
        setError('')

        const safeFetch = async (promise, defaultVal) => {
          try { return await promise; } 
          catch (e) { console.warn('Historical endpoint partially failed:', e); return defaultVal; }
        }

        const [championsData, scorersData, teamsData, mvpsData, statsData] = await Promise.all([
          safeFetch(historicalService.getChampions(), []),
          safeFetch(historicalService.getTopScorers(), []),
          safeFetch(historicalService.getBestTeams(), []),
          safeFetch(historicalService.getMVPPlayers(), []),
          safeFetch(historicalService.getGeneralStatistics(), {
            totalTournaments: 0, uniqueChampions: 0, totalGoals: 0, totalMVPs: 0
          })
        ])

        setChampions(championsData || [])
        // Filtrar solo goleadores con goles > 0 y ordenar por cantidad de goles
        const validScorers = (scorersData || [])
          .filter(s => (s.goles || 0) > 0)
          .sort((a, b) => (b.goles || 0) - (a.goles || 0))
        console.log('[Historicos] Goleadores filtrados:', validScorers)
        setTopScorers(validScorers)
        setBestTeams(teamsData || [])
        setMvpPlayers(mvpsData || [])
        setStatistics(statsData || {
          totalTournaments: 0,
          uniqueChampions: 0,
          totalGoals: 0,
          totalMVPs: 0
        })
      } catch (err) {
        console.error('Error fetching historical data:', err)
        setError('Error al cargar los datos históricos. Por favor, intente nuevamente.')
      } finally {
        setLoading(false)
      }
    }

    fetchHistoricalData()
  }, [])

  const tabs = [
    {
      label: 'Campeones',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {champions.map((champion, index) => (
                <motion.div
                  key={champion.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:bg-white/5 transition-colors cursor-pointer">
                    <div className="p-6">
                      <div className="text-center mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Trophy className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{champion.torneo?.nombre || 'Torneo'}</h3>
                        <Badge variant="success">{champion.torneo?.fechaFin || '-'}</Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Trophy className="w-4 h-4 text-yellow-400" />
                            <span className="font-medium text-white">Campeón</span>
                          </div>
                          <span className="font-bold text-yellow-400">{champion.equipo?.nombre || '-'}</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <span className="text-white/60">Subcampeón</span>
                          <span className="font-medium text-white">{champion.subcampeon?.nombre || '-'}</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <span className="text-white/60">3er Lugar</span>
                          <span className="font-medium text-white">{champion.tercerLugar?.nombre || '-'}</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-white/60">Equipos</p>
                          <p className="font-medium text-white">{champion.totalEquipos || '-'}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Goles</p>
                          <p className="font-medium text-white">{champion.totalGoles || '-'}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Goleador</p>
                          <p className="font-medium text-neon-green">{champion.goleador?.nombre || '-'}</p>
                        </div>
                        <div>
                          <p className="text-white/60">MVP</p>
                          <p className="font-medium text-purple-400">{champion.mvp?.nombre || '-'}</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Goleadores',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Tabla de Goleadores Histórica</h3>
              <Button variant="outline">
                Ver Todos
              </Button>
            </div>
            
            <div className="space-y-3">
              {topScorers.length > 0 ? (
                topScorers.map((scorer, index) => (
                  <Card key={scorer.id || index} className="hover:bg-white/5 transition-colors">
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                            index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                            index === 1 ? 'bg-gray-400/20 text-gray-400' :
                            index === 2 ? 'bg-orange-600/20 text-orange-400' :
                            'bg-white/10 text-white/60'
                          }`}>
                            {index + 1}
                          </div>

                          <div>
                            <h4 className="font-bold text-white text-lg">{scorer.jugador?.nombre || scorer.nombre || scorer.jugadorNombre || '-'}</h4>
                            <p className="text-white/60">{scorer.equipo?.nombre || scorer.equipoNombre || '-'}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="font-bold text-3xl text-neon-green">{scorer.goles || 0}</p>
                          <p className="text-sm text-white/60">goles</p>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                        <div>
                          <p className="text-white/60">Partidos</p>
                          <p className="font-medium text-white">{scorer.partidos || scorer.partidosJugados || 0}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Asistencias</p>
                          <p className="font-medium text-electric-blue">{scorer.asistencias || 0}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Promedio</p>
                          <p className="font-medium text-white">{scorer.promedio?.toFixed(2) || ((scorer.goles / (scorer.partidos || scorer.partidosJugados || 1)) || 0).toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Hat-tricks</p>
                          <p className="font-medium text-yellow-400">{scorer.hatTricks || 0}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Goles/Partido</p>
                          <p className="font-medium text-neon-green">{((scorer.goles || 0) / ((scorer.partidos || scorer.partidosJugados || 1))).toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-8 text-center">
                  <Target className="w-12 h-12 mx-auto text-white/20 mb-3" />
                  <p className="text-white/60">Aún no hay goleadores históricos registrados</p>
                  <p className="text-sm text-white/40 mt-2">
                    Los goles aparecerán aquí cuando se registren en los partidos
                  </p>
                </Card>
              )}
            </div>
          </div>
        </Tabs.Panel>
      )
    },
    {
      label: 'Mejores Equipos',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Ranking de Equipos Histórico</h3>
              <Button variant="outline">
                Ver Todos
              </Button>
            </div>
            
            <div className="space-y-3">
              {bestTeams.map((team, index) => (
                <Card key={team.id || index} className="hover:bg-white/5 transition-colors">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                          index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                          index === 1 ? 'bg-gray-400/20 text-gray-400' :
                          index === 2 ? 'bg-orange-600/20 text-orange-400' :
                          'bg-white/10 text-white/60'
                        }`}>
                          {index + 1}
                        </div>

                        <div>
                          <h4 className="font-bold text-white text-lg">{team.equipo?.nombre || team.nombre || '-'}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <Trophy className="w-4 h-4 text-yellow-400" />
                            <span className="text-white/60">{team.titulos || 0} títulos</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-bold text-2xl text-neon-green">{team.porcentajeVictorias?.toFixed(1) || 0}%</p>
                        <p className="text-sm text-white/60">victorias</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/10">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-white/60">Victorias</p>
                          <p className="font-medium text-green-400">{team.victorias || 0}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Empates</p>
                          <p className="font-medium text-yellow-400">{team.empates || 0}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Derrotas</p>
                          <p className="font-medium text-red-400">{team.derrotas || 0}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Goles</p>
                          <p className="font-medium text-white">{team.golesFavor || 0}:{team.golesContra || 0}</p>
                        </div>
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
      label: 'MVPs',
      content: (
        <Tabs.Panel>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Jugadores Más Valiosos</h3>
              <Button variant="outline">
                Ver Todos
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mvpPlayers.map((mvp, index) => (
                <motion.div
                  key={mvp.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:bg-white/5 transition-colors">
                    <div className="p-6">
                      <div className="text-center mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Star className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1">{mvp.jugador?.nombre || mvp.nombre || '-'}</h3>
                        <p className="text-white/60 text-sm">{mvp.equipo?.nombre || '-'}</p>
                        <Badge variant="info" className="mt-2">{mvp.torneo?.nombre || mvp.temporada || '-'}</Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Posición</span>
                          <span className="font-medium text-white">{mvp.posicion || mvp.jugador?.posicion || '-'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Calificación</span>
                          <span className="font-medium text-purple-400">{mvp.rating || mvp.calificacion || 0}/10</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Partidos</span>
                          <span className="font-medium text-white">{mvp.partidos || 0}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Goles</span>
                          <span className="font-medium text-neon-green">{mvp.goles || 0}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Asistencias</span>
                          <span className="font-medium text-electric-blue">{mvp.asistencias || 0}</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/10">
                        <div className="flex flex-wrap gap-2">
                          {(mvp.premios || mvp.awards || []).map((award, awardIndex) => (
                            <Badge key={awardIndex} variant="neon" className="text-xs">
                              <Award className="w-3 h-3 mr-1" />
                              {award}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </Tabs.Panel>
      )
    }
  ]

  const stats = [
    { title: 'Torneos Jugados', value: statistics.totalTournaments.toString(), color: 'from-neon-green to-green-500' },
    { title: 'Campeones Diferentes', value: statistics.uniqueChampions.toString(), color: 'from-yellow-500 to-orange-500' },
    { title: 'Total Goles', value: statistics.totalGoals.toString(), color: 'from-electric-blue to-blue-500' },
    { title: 'Jugadores MVP', value: statistics.totalMVPs.toString(), color: 'from-purple-500 to-pink-500' }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 text-neon-green animate-spin mx-auto mb-4" />
          <p className="text-white/60">Cargando datos históricos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Históricos</h1>
          <p className="text-white/60">Estadísticas históricas y récords del sistema</p>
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
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-white/60 text-sm">{stat.title}</p>
            </Card>
          </motion.div>
        ))}
      </div>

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

export default Historicos
