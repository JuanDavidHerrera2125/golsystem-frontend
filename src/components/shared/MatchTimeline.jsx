import React from 'react'
import { motion } from 'framer-motion'
import { Target, AlertTriangle, RotateCcw, Users } from 'lucide-react'
import Badge from '../ui/Card'

const MatchTimeline = ({ events, compact = false }) => {
  const getEventIcon = (type) => {
    switch (type) {
      case 'goal':
        return <Target className="w-4 h-4 text-neon-green" />
      case 'yellow-card':
        return <div className="w-4 h-4 bg-yellow-400 rounded"></div>
      case 'red-card':
        return <div className="w-4 h-4 bg-red-400 rounded"></div>
      case 'substitution':
        return <RotateCcw className="w-4 h-4 text-electric-blue" />
      case 'injury':
        return <AlertTriangle className="w-4 h-4 text-orange-400" />
      default:
        return <div className="w-4 h-4 bg-white/40 rounded-full"></div>
    }
  }

  const getEventColor = (type) => {
    switch (type) {
      case 'goal':
        return 'from-neon-green/20 to-green-500/20 border-neon-green/30'
      case 'yellow-card':
        return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30'
      case 'red-card':
        return 'from-red-500/20 to-pink-500/20 border-red-500/30'
      case 'substitution':
        return 'from-electric-blue/20 to-blue-500/20 border-electric-blue/30'
      case 'injury':
        return 'from-orange-500/20 to-red-500/20 border-orange-500/30'
      default:
        return 'from-white/10 to-white/5 border-white/20'
    }
  }

  const getEventLabel = (type) => {
    switch (type) {
      case 'goal':
        return 'GOL'
      case 'yellow-card':
        return 'TARJETA AMARILLA'
      case 'red-card':
        return 'TARJETA ROJA'
      case 'substitution':
        return 'CAMBIO'
      case 'injury':
        return 'LESIÓN'
      default:
        return 'EVENTO'
    }
  }

  return (
    <div className="space-y-3">
      {events.map((event, index) => (
        <motion.div
          key={event.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="relative"
        >
          {/* Timeline Line */}
          {index < events.length - 1 && (
            <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-white/10"></div>
          )}
          
          {/* Event Card */}
          <div className="flex items-start space-x-4">
            {/* Event Icon */}
            <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br ${getEventColor(event.type)} border flex-shrink-0`}>
              {getEventIcon(event.type)}
            </div>
            
            {/* Event Content */}
            <div className={`flex-1 p-4 rounded-lg border ${getEventColor(event.type)} bg-white/5`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-neon-green text-lg">{event.minute}'</span>
                  <span className="text-xs font-medium text-white/60 uppercase tracking-wider">
                    {getEventLabel(event.type)}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    event.team === 'home' 
                      ? 'bg-neon-green/20 text-neon-green' 
                      : 'bg-electric-blue/20 text-electric-blue'
                  }`}>
                    {event.team === 'home' ? 'LOCAL' : 'VISITA'}
                  </span>
                </div>
              </div>
              
              <p className="text-white/80 text-sm">{event.description}</p>
              
              {/* Additional Details */}
              {event.additionalInfo && (
                <div className="mt-2 pt-2 border-t border-white/10">
                  <div className="flex items-center space-x-2 text-xs text-white/60">
                    <Users className="w-3 h-3" />
                    <span>{event.additionalInfo}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ))}
      
      {events.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-white/40" />
          </div>
          <p className="text-white/60">No hay eventos registrados</p>
        </div>
      )}
    </div>
  )
}

export default MatchTimeline
