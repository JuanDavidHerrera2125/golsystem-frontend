import React from 'react'
import { motion } from 'framer-motion'
import { 
  Trophy, 
  Square, 
  AlertTriangle, 
  RefreshCw,
  UserX,
  Activity,
  Flag,
  Play,
  Pause,
  CheckCircle,
  Circle
} from 'lucide-react'

/**
 * EventoTimeline - Timeline cronológico de eventos del partido
 * 
 * Muestra todos los eventos del partido ordenados cronológicamente:
 * - Goles (con asistencia opcional)
 * - Tarjetas (amarillas y rojas)
 * - Sustituciones
 * - Inicio/Fin de partido
 * - Entretiempo
 * 
 * Diseño: Scroll vertical con eventos tipo "chat" o "log"
 */

const TIPOS_EVENTO = {
  GOL: {
    icon: Trophy,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30',
    label: 'GOL'
  },
  TARJETA_AMARILLA: {
    icon: Square,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/30',
    label: 'AMARILLA'
  },
  TARJETA_ROJA: {
    icon: Square,
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
    label: 'ROJA'
  },
  SUSTITUCION: {
    icon: RefreshCw,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/30',
    label: 'CAMBIO'
  },
  LESION: {
    icon: UserX,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    borderColor: 'border-orange-500/30',
    label: 'LESIÓN'
  },
  INICIO: {
    icon: Play,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30',
    label: 'INICIO'
  },
  ENTRETIEMPO: {
    icon: Pause,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/30',
    label: 'ENTRETIEMPO'
  },
  FIN: {
    icon: CheckCircle,
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
    label: 'FIN'
  }
}

const EventoTimeline = ({ 
  eventos, 
  equipoLocalId,
  equipoLocalNombre,
  equipoVisitanteNombre
}) => {
  // Ordenar eventos por minuto (cronológico)
  const eventosOrdenados = [...eventos].sort((a, b) => a.minuto - b.minuto)
  
  const getTipoEventoInfo = (tipo) => {
    return TIPOS_EVENTO[tipo] || {
      icon: Circle,
      color: 'text-gray-400',
      bgColor: 'bg-gray-500/20',
      borderColor: 'border-gray-500/30',
      label: tipo
    }
  }
  
  const getEquipoNombre = (equipoId) => {
    return equipoId === equipoLocalId ? equipoLocalNombre : equipoVisitanteNombre
  }
  
  const getEquipoColor = (equipoId) => {
    return equipoId === equipoLocalId ? 'text-blue-400' : 'text-red-400'
  }
  
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between">
        <h3 className="text-sm font-medium text-white/80 flex items-center">
          <Activity className="w-4 h-4 mr-2" />
          Timeline de Eventos
        </h3>
        <span className="text-xs text-white/40">
          {eventos.length} evento{eventos.length !== 1 ? 's' : ''}
        </span>
      </div>
      
      {/* Lista de Eventos */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {eventosOrdenados.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/40">
            <Flag className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-sm">El partido aún no tiene eventos</p>
            <p className="text-xs mt-1">Los goles, tarjetas y cambios aparecerán aquí</p>
          </div>
        ) : (
          eventosOrdenados.map((evento, index) => {
            const tipoInfo = getTipoEventoInfo(evento.tipo)
            const IconComponent = tipoInfo.icon
            const isLocal = evento.equipoId === equipoLocalId
            
            return (
              <motion.div
                key={evento.id || index}
                initial={{ opacity: 0, x: isLocal ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`flex items-start space-x-3 p-2 rounded-lg ${tipoInfo.bgColor} ${tipoInfo.borderColor} border`}
              >
                {/* Minuto */}
                <div className="flex-shrink-0 w-10 text-center">
                  <span className="text-sm font-mono font-bold text-white/80">
                    {evento.minuto}'
                  </span>
                </div>
                
                {/* Icono */}
                <div className={`flex-shrink-0 ${tipoInfo.color}`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                
                {/* Contenido */}
                <div className="flex-1 min-w-0">
                  {/* Tipo y Equipo */}
                  <div className="flex items-center space-x-2 mb-1">
                    <span className={`text-xs font-bold ${tipoInfo.color}`}>
                      {tipoInfo.label}
                    </span>
                    {evento.equipoId && (
                      <span className={`text-xs ${getEquipoColor(evento.equipoId)}`}>
                        {getEquipoNombre(evento.equipoId)}
                      </span>
                    )}
                  </div>
                  
                  {/* Descripción */}
                  <p className="text-sm text-white/90">
                    {evento.descripcion}
                  </p>
                  
                  {/* Detalles adicionales */}
                  {evento.tipo === 'GOL' && evento.datosAdicionales?.tipoGol && (
                    <p className="text-xs text-white/50 mt-1">
                      Tipo: {evento.datosAdicionales.tipoGol}
                    </p>
                  )}
                  
                  {evento.tipo === 'TARJETA_ROJA' && (
                    <p className="text-xs text-red-400/70 mt-1">
                      ⚠️ Suspensión automática para siguiente partido
                    </p>
                  )}
                </div>
                
                {/* Timestamp (hora real) */}
                {evento.timestamp && (
                  <div className="flex-shrink-0 text-xs text-white/30">
                    {new Date(evento.timestamp).toLocaleTimeString('es-ES', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                )}
              </motion.div>
            )
          })
        )}
      </div>
      
      {/* Leyenda */}
      <div className="px-4 py-2 border-t border-white/10 flex items-center justify-center space-x-4 text-xs">
        <div className="flex items-center space-x-1">
          <Trophy className="w-3 h-3 text-green-400" />
          <span className="text-white/50">Gol</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-3 bg-yellow-500 rounded-sm" />
          <span className="text-white/50">Amarilla</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-3 bg-red-500 rounded-sm" />
          <span className="text-white/50">Roja</span>
        </div>
        <div className="flex items-center space-x-1">
          <RefreshCw className="w-3 h-3 text-blue-400" />
          <span className="text-white/50">Cambio</span>
        </div>
      </div>
    </div>
  )
}

export default EventoTimeline
