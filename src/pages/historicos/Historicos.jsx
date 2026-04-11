import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Star, Target, Calendar, Award, TrendingUp, Users } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Tabs from '../../components/ui/Tabs'

const Historicos = () => {
  const [activeTab, setActiveTab] = useState(0)

  // Mock data - en producción vendría de la API
  const champions = [
    { 
      id: 1, 
      tournament: 'Copa Elite 2024', 
      champion: 'FC Elite', 
      runnerUp: 'Real FC',
      thirdPlace: 'Atlético Junior',
      date: '2024-05-20',
      teams: 8,
      matches: 28,
      goals: 84,
      topScorer: 'Carlos Rodríguez',
      topScorerGoals: 12,
      mvp: 'Diego Martínez'
    },
    { 
      id: 2, 
      tournament: 'Liga Juvenil 2023', 
      champion: 'Real FC', 
      runnerUp: 'Millonarios',
      thirdPlace: 'Nacional',
      date: '2023-12-15',
      teams: 12,
      matches: 66,
      goals: 198,
      topScorer: 'Juan García',
      topScorerGoals: 18,
      mvp: 'Pedro López'
    },
    { 
      id: 3, 
      tournament: 'Torneo Rápido 2023', 
      champion: 'Atlético Junior', 
      runnerUp: 'Deportivo Cali',
      thirdPlace: 'FC Elite',
      date: '2023-08-10',
      teams: 6,
      matches: 15,
      goals: 42,
      topScorer: 'Luis Hernández',
      topScorerGoals: 8,
      mvp: 'Miguel Ángel'
    }
  ]

  const topScorers = [
    { 
      rank: 1, 
      name: 'Carlos Rodríguez', 
      team: 'FC Elite', 
      goals: 28, 
      assists: 15,
      matches: 45,
      average: 0.62,
      hatTricks: 3
    },
    { 
      rank: 2, 
      name: 'Juan García', 
      team: 'Real FC', 
      goals: 24, 
      assists: 12,
      matches: 42,
      average: 0.57,
      hatTricks: 2
    },
    { 
      rank: 3, 
      name: 'Diego Martínez', 
      team: 'FC Elite', 
      goals: 18, 
      assists: 22,
      matches: 48,
      average: 0.38,
      hatTricks: 1
    },
    { 
      rank: 4, 
      name: 'Luis Hernández', 
      team: 'Atlético Junior', 
      goals: 15, 
      assists: 8,
      matches: 40,
      average: 0.38,
      hatTricks: 0
    },
    { 
      rank: 5, 
      name: 'Pedro López', 
      team: 'Deportivo Cali', 
      goals: 12, 
      assists: 6,
      matches: 38,
      average: 0.32,
      hatTricks: 1
    }
  ]

  const bestTeams = [
    { 
      rank: 1, 
      name: 'FC Elite', 
      titles: 3, 
      runnerUps: 1,
      wins: 45,
      losses: 8,
      draws: 5,
      goalsFor: 128,
      goalsAgainst: 42,
      winPercentage: 75.0
    },
    { 
      rank: 2, 
      name: 'Real FC', 
      titles: 2, 
      runnerUps: 2,
      wins: 38,
      losses: 12,
      draws: 8,
      goalsFor: 112,
      goalsAgainst: 48,
      winPercentage: 65.5
    },
    { 
      rank: 3, 
      name: 'Atlético Junior', 
      titles: 1, 
      runnerUps: 1,
      wins: 32,
      losses: 15,
      draws: 10,
      goalsFor: 98,
      goalsAgainst: 58,
      winPercentage: 56.1
    }
  ]

  const mvpPlayers = [
    { 
      season: 'Copa Elite 2024',
      player: 'Diego Martínez',
      team: 'FC Elite',
      position: 'Centrocampista',
      matches: 15,
      goals: 5,
      assists: 8,
      rating: 8.8,
      awards: ['Mejor Jugador', 'Mejor Asistidor']
    },
    { 
      season: 'Liga Juvenil 2023',
      player: 'Pedro López',
      team: 'Real FC',
      position: 'Portero',
      matches: 22,
      cleanSheets: 12,
      goals: 0,
      rating: 8.5,
      awards: ['Mejor Portero', 'Mejor Jugador']
    },
    { 
      season: 'Torneo Rápido 2023',
      player: 'Miguel Ángel',
      team: 'Atlético Junior',
      position: 'Centrocampista',
      matches: 8,
      goals: 3,
      assists: 5,
      rating: 8.7,
      awards: ['Mejor Jugador']
    }
  ]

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
                        <h3 className="text-xl font-bold text-white mb-2">{champion.tournament}</h3>
                        <Badge variant="success">{champion.date}</Badge>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <Trophy className="w-4 h-4 text-yellow-400" />
                            <span className="font-medium text-white">Campeón</span>
                          </div>
                          <span className="font-bold text-yellow-400">{champion.champion}</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <span className="text-white/60">Subcampeón</span>
                          <span className="font-medium text-white">{champion.runnerUp}</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <span className="text-white/60">3er Lugar</span>
                          <span className="font-medium text-white">{champion.thirdPlace}</span>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-white/60">Equipos</p>
                          <p className="font-medium text-white">{champion.teams}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Goles</p>
                          <p className="font-medium text-white">{champion.goals}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Goleador</p>
                          <p className="font-medium text-neon-green">{champion.topScorer}</p>
                        </div>
                        <div>
                          <p className="text-white/60">MVP</p>
                          <p className="font-medium text-purple-400">{champion.mvp}</p>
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
              {topScorers.map((scorer, index) => (
                <Card key={scorer.rank} className="hover:bg-white/5 transition-colors">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                          index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                          index === 1 ? 'bg-gray-400/20 text-gray-400' :
                          index === 2 ? 'bg-orange-600/20 text-orange-400' :
                          'bg-white/10 text-white/60'
                        }`}>
                          {scorer.rank}
                        </div>
                        
                        <div>
                          <h4 className="font-bold text-white text-lg">{scorer.name}</h4>
                          <p className="text-white/60">{scorer.team}</p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold text-3xl text-neon-green">{scorer.goals}</p>
                        <p className="text-sm text-white/60">goles</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <p className="text-white/60">Partidos</p>
                        <p className="font-medium text-white">{scorer.matches}</p>
                      </div>
                      <div>
                        <p className="text-white/60">Asistencias</p>
                        <p className="font-medium text-electric-blue">{scorer.assists}</p>
                      </div>
                      <div>
                        <p className="text-white/60">Promedio</p>
                        <p className="font-medium text-white">{scorer.average}</p>
                      </div>
                      <div>
                        <p className="text-white/60">Hat-tricks</p>
                        <p className="font-medium text-yellow-400">{scorer.hatTricks}</p>
                      </div>
                      <div>
                        <p className="text-white/60">Goles/Partido</p>
                        <p className="font-medium text-neon-green">{(scorer.goals / scorer.matches).toFixed(2)}</p>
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
                <Card key={team.rank} className="hover:bg-white/5 transition-colors">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                          index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                          index === 1 ? 'bg-gray-400/20 text-gray-400' :
                          index === 2 ? 'bg-orange-600/20 text-orange-400' :
                          'bg-white/10 text-white/60'
                        }`}>
                          {team.rank}
                        </div>
                        
                        <div>
                          <h4 className="font-bold text-white text-lg">{team.name}</h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <Trophy className="w-4 h-4 text-yellow-400" />
                            <span className="text-white/60">{team.titles} títulos</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold text-2xl text-neon-green">{team.winPercentage}%</p>
                        <p className="text-sm text-white/60">victorias</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-white/60">Victorias</p>
                          <p className="font-medium text-green-400">{team.wins}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Empates</p>
                          <p className="font-medium text-yellow-400">{team.draws}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Derrotas</p>
                          <p className="font-medium text-red-400">{team.losses}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Goles</p>
                          <p className="font-medium text-white">{team.goalsFor}:{team.goalsAgainst}</p>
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
                  key={mvp.season}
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
                        <h3 className="text-lg font-bold text-white mb-1">{mvp.player}</h3>
                        <p className="text-white/60 text-sm">{mvp.team}</p>
                        <Badge variant="info" className="mt-2">{mvp.season}</Badge>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Posición</span>
                          <span className="font-medium text-white">{mvp.position}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Calificación</span>
                          <span className="font-medium text-purple-400">{mvp.rating}/10</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Partidos</span>
                          <span className="font-medium text-white">{mvp.matches}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Goles</span>
                          <span className="font-medium text-neon-green">{mvp.goals}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Asistencias</span>
                          <span className="font-medium text-electric-blue">{mvp.assists}</span>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-white/10">
                        <div className="flex flex-wrap gap-2">
                          {mvp.awards.map((award, awardIndex) => (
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
    { title: 'Torneos Jugados', value: '12', color: 'from-neon-green to-green-500' },
    { title: 'Campeones Diferentes', value: '5', color: 'from-yellow-500 to-orange-500' },
    { title: 'Total Goles', value: '324', color: 'from-electric-blue to-blue-500' },
    { title: 'Jugadores MVP', value: '8', color: 'from-purple-500 to-pink-500' }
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
          <h1 className="text-3xl font-bold text-white mb-2">Históricos</h1>
          <p className="text-white/60">Estadísticas históricas y récords del sistema</p>
        </div>
      </motion.div>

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
