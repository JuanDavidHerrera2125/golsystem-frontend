import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Eye, Target, Trophy } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

const MatchCard = ({ match, compact = false }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'en-juego': return 'text-neon-green'
      case 'finalizado': return 'text-white'
      case 'programado': return 'text-yellow-400'
      default: return 'text-white'
    }
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case 'en-juego': return 'neon'
      case 'finalizado': return 'info'
      case 'programado': return 'warning'
      default: return 'default'
    }
  }

  return (
    <motion.div
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`${compact ? '' : 'h-full'}`}
    >
      <Card className={`hover:bg-white/5 transition-all cursor-pointer ${match.status === 'en-juego' ? 'animate-glow border-2 border-neon-green/20' : ''}`}>
        <div className={`p-${compact ? '4' : '6'}`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Badge variant={getStatusVariant(match.status)} className="text-xs">
                {match.status === 'en-juego' ? 'EN VIVO' : 
                 match.status === 'finalizado' ? 'FINALIZADO' : 
                 match.status === 'programado' ? 'PROGRAMADO' : 
                 match.status.toUpperCase()}
              </Badge>
              {match.minute && (
                <span className="text-neon-green text-sm font-medium animate-pulse">
                  {match.minute}'
                </span>
              )}
            </div>
            
            {!compact && (
              <Link to={`/partidos/${match.id}`}>
                <Button variant="ghost" size="sm" icon={Eye}>
                  Ver
                </Button>
              </Link>
            )}
          </div>

          {/* Score */}
          <div className="flex items-center justify-center mb-4">
            <div className="text-center flex-1">
              <p className={`font-bold ${compact ? 'text-lg' : 'text-xl'} text-white mb-1`}>{match.home}</p>
            </div>
            <div className={`px-${compact ? '3' : '6'}`}>
              <p className={`font-bold ${compact ? 'text-2xl' : 'text-3xl'} ${getStatusColor(match.status)}`}>
                {match.score}
              </p>
            </div>
            <div className="text-center flex-1">
              <p className={`font-bold ${compact ? 'text-lg' : 'text-xl'} text-white mb-1`}>{match.away}</p>
            </div>
          </div>

          {/* Goals */}
          {match.goals && match.goals.length > 0 && (
            <div className="mb-4">
              <div className="space-y-1">
                {match.goals.slice(0, compact ? 2 : 3).map((goal, index) => (
                  <div key={index} className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-1">
                      <Target className="w-3 h-3 text-neon-green" />
                      <span className="text-white/60">{goal.player}</span>
                    </div>
                    <span className="text-white/40">{goal.minute}'</span>
                  </div>
                ))}
                {match.goals.length > (compact ? 2 : 3) && (
                  <div className="text-center text-xs text-white/40">
                    +{match.goals.length - (compact ? 2 : 3)} goles más
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className={`pt-${compact ? '3' : '4'} border-t border-white/10 space-y-2`}>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1 text-white/60">
                <Calendar className="w-3 h-3" />
                <span>{match.date}</span>
              </div>
              {!compact && (
                <div className="flex items-center space-x-1 text-white/60">
                  <MapPin className="w-3 h-3" />
                  <span>{match.stadium}</span>
                </div>
              )}
            </div>
            
            {!compact && (
              <div className="text-center">
                <Badge variant="outline" className="text-xs">
                  <Trophy className="w-3 h-3 mr-1" />
                  {match.tournament}
                </Badge>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

export default MatchCard
