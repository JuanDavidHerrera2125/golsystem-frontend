import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Trophy, Users, Calendar, Target, MapPin, Eye } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

const TournamentCard = ({ tournament, compact = false }) => {
  // Mapear estado del backend a formato de UI
  const mapStatus = (estado) => {
    switch (estado) {
      case 'EN_CURSO': return 'active'
      case 'FINALIZADO': return 'completed'
      case 'CONFIGURACION': return 'pending'
      default: return 'pending'
    }
  }

  const status = mapStatus(tournament.estado)

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-neon-green'
      case 'completed': return 'text-electric-blue'
      case 'pending': return 'text-yellow-400'
      default: return 'text-white'
    }
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case 'active': return 'success'
      case 'completed': return 'info'
      case 'pending': return 'warning'
      default: return 'default'
    }
  }

  // Calcular progreso basado en datos reales
  const calculateProgress = () => {
    if (tournament.estado === 'FINALIZADO') return 100
    if (tournament.estado === 'CONFIGURACION') return 0
    
    const totalFases = tournament.totalFases || 1
    const faseActual = tournament.faseActualNumero || 0
    return Math.min((faseActual / totalFases) * 100, 95)
  }

  const progressPercentage = calculateProgress()

  return (
    <motion.div
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`${compact ? '' : 'h-full'}`}
    >
      <Card className={`hover:bg-white/5 transition-all cursor-pointer ${status === 'active' ? 'animate-glow border-2 border-neon-green/20' : ''}`}>
        <div className={`p-${compact ? '4' : '6'}`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 bg-gradient-to-br ${
                status === 'active' ? 'from-neon-green to-green-500' :
                status === 'completed' ? 'from-electric-blue to-blue-500' :
                'from-yellow-500 to-orange-500'
              } rounded-xl flex items-center justify-center`}>
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className={`font-bold text-white ${compact ? 'text-sm' : 'text-lg'}`}>{tournament.nombre}</h3>
                <p className="text-xs text-white/60">{tournament.categoria || 'Sin categoría'}</p>
              </div>
            </div>
            
            <Badge variant={getStatusVariant(status)} className="text-xs">
              {tournament.estado === 'EN_CURSO' ? 'EN CURSO' : 
               tournament.estado === 'FINALIZADO' ? 'FINALIZADO' : 
               tournament.estado === 'CONFIGURACION' ? 'CONFIGURACIÓN' : 
               tournament.estado}
            </Badge>
          </div>

          {/* Progress */}
          {!compact && tournament.estado !== 'CONFIGURACION' && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-white/60">Progreso</span>
                <span className="text-xs font-medium text-white">{progressPercentage}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    tournament.estado === 'FINALIZADO' 
                      ? 'bg-gradient-to-r from-electric-blue to-blue-500' 
                      : 'bg-gradient-to-r from-neon-green to-green-500'
                  }`}
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className={`grid grid-cols-${compact ? '2' : '3'} gap-4 mb-4`}>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Users className="w-4 h-4 text-white/40" />
              </div>
              <p className={`font-bold text-white ${compact ? 'text-sm' : 'text-lg'}`}>{tournament.totalEquipos || 0}</p>
              <p className="text-xs text-white/60">Equipos</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Target className="w-4 h-4 text-white/40" />
              </div>
              <p className={`font-bold text-white ${compact ? 'text-sm' : 'text-lg'}`}>{tournament.minJugadores || 0}-{tournament.maxJugadores || 0}</p>
              <p className="text-xs text-white/60">Jugadores</p>
            </div>
            
            {!compact && (
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <Calendar className="w-4 h-4 text-white/40" />
                </div>
                <p className="font-bold text-white text-lg">
                  {tournament.faseActualNumero > 0 ? `Fase ${tournament.faseActualNumero}` : 'Sin fase'}
                </p>
                <p className="text-xs text-white/60">Fase Actual</p>
              </div>
            )}
          </div>

          {/* Dates */}
          <div className={`flex items-center justify-between text-xs text-white/60 mb-4`}>
            <div className="flex items-center space-x-1">
              <Calendar className="w-3 h-3" />
              <span>{tournament.fechaInicio || 'Sin fecha'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>{tournament.ciudad || 'Sin ubicación'}</span>
            </div>
          </div>

          {/* Prize / Campeón */}
          {tournament.campeon && !compact && (
            <div className="mb-4 p-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg">
              <div className="flex items-center space-x-2">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-medium text-yellow-400">Campeón: {tournament.campeon.nombre}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className={`pt-${compact ? '3' : '4'} border-t border-white/10 flex items-center justify-between`}>
            <div className="text-xs text-white/60">
              {tournament.estado === 'EN_CURSO' ? 'En progreso' : 
               tournament.estado === 'FINALIZADO' ? 'Finalizado' : 
               'En configuración'}
            </div>
            
            <Link to={`/torneos/${tournament.id}`}>
              <Button variant="ghost" size="sm" icon={Eye}>
                {compact ? 'Ver' : 'Ver Detalles'}
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

export default TournamentCard
