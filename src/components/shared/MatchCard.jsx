import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Eye, Target, Trophy } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

const MatchCard = ({ match, compact = false }) => {
  // Mapear estado del backend (Encuentro.estado) a UI
  const mapStatus = (estado) => {
    switch (estado) {
      case 'EN_JUEGO': return 'en-juego'
      case 'ENTRETIEMPO': return 'en-juego'
      case 'FINALIZADO': return 'finalizado'
      case 'SIN_INICIAR': return 'programado'
      case 'PAUSADO': return 'programado'
      default: return 'programado'
    }
  }

  const status = mapStatus(match.estado)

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

  // Extraer datos del backend (Encuentro entity)
  const equipoLocal = match.equipoLocal?.equipo?.nombre || match.equipoLocalNombre || 'Local'
  const equipoVisitante = match.equipoVisitante?.equipo?.nombre || match.equipoVisitanteNombre || 'Visitante'
  const golesLocal = match.golesLocal ?? '-'
  const golesVisitante = match.golesVisitante ?? '-'
  const score = match.estado === 'SIN_INICIAR' ? 'VS' : `${golesLocal} - ${golesVisitante}`
  const torneoNombre = match.fase?.torneo?.nombre || match.torneo || 'Torneo'

  return (
    <motion.div
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`${compact ? '' : 'h-full'}`}
    >
      <Card className={`hover:bg-white/5 transition-all cursor-pointer ${status === 'en-juego' ? 'animate-glow border-2 border-neon-green/20' : ''}`}>
        <div className={`p-${compact ? '4' : '6'}`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Badge variant={getStatusVariant(status)} className="text-xs">
                {match.estado === 'EN_JUEGO' ? 'EN VIVO' : 
                 match.estado === 'ENTRETIEMPO' ? 'ENTRETIEMPO' :
                 match.estado === 'FINALIZADO' ? 'FINALIZADO' : 
                 match.estado === 'SIN_INICIAR' ? 'PROGRAMADO' : 
                 match.estado}
              </Badge>
              {(match.estado === 'EN_JUEGO' || match.estado === 'ENTRETIEMPO') && match.minutoJuego && (
                <span className="text-neon-green text-sm font-medium animate-pulse">
                  {match.minutoJuego}'
                </span>
              )}
            </div>
            
            {!compact && (
              <Link to={`/partidos/${match.id}/match-center`}>
                <Button variant="ghost" size="sm" icon={Eye}>
                  Ver
                </Button>
              </Link>
            )}
          </div>

          {/* Score */}
          <div className="flex items-center justify-center mb-4">
            <div className="text-center flex-1">
              <p className={`font-bold ${compact ? 'text-lg' : 'text-xl'} text-white mb-1`}>{equipoLocal}</p>
            </div>
            <div className={`px-${compact ? '3' : '6'}`}>
              <p className={`font-bold ${compact ? 'text-2xl' : 'text-3xl'} ${getStatusColor(status)}`}>
                {score}
              </p>
            </div>
            <div className="text-center flex-1">
              <p className={`font-bold ${compact ? 'text-lg' : 'text-xl'} text-white mb-1`}>{equipoVisitante}</p>
            </div>
          </div>

          {/* Footer */}
          <div className={`pt-${compact ? '3' : '4'} border-t border-white/10 space-y-2`}>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-1 text-white/60">
                <Calendar className="w-3 h-3" />
                <span>{match.fechaHora ? new Date(match.fechaHora).toLocaleDateString() : 'Sin fecha'}</span>
              </div>
              {!compact && match.lugar && (
                <div className="flex items-center space-x-1 text-white/60">
                  <MapPin className="w-3 h-3" />
                  <span>{match.lugar}</span>
                </div>
              )}
            </div>
            
            {!compact && (
              <div className="text-center">
                <Badge variant="outline" className="text-xs">
                  <Trophy className="w-3 h-3 mr-1" />
                  {torneoNombre}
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
