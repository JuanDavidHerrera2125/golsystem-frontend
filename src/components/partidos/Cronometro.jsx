import React from 'react'
import { motion } from 'framer-motion'
import { Play, Pause } from 'lucide-react'

const ESTADOS = {
  SIN_INICIAR: 'SIN_INICIAR',
  EN_JUEGO: 'EN_JUEGO',
  PAUSADO: 'PAUSADO',
  ENTRETIEMPO: 'ENTRETIEMPO',
  TIEMPO_EXTRA: 'TIEMPO_EXTRA',
  FINALIZADO: 'FINALIZADO'
}

const Cronometro = ({ tiempo, estado }) => {
  // Formatear tiempo a MM:SS - tiempo viene en SEGUNDOS
  const formatearTiempo = (segundosTotales) => {
    const minutos = Math.floor(segundosTotales / 60)
    const segundos = segundosTotales % 60
    return `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`
  }
  
  const getEstadoInfo = () => {
    switch (estado) {
      case ESTADOS.SIN_INICIAR:
        return { label: 'Sin Iniciar', color: 'text-gray-400', bgColor: 'bg-gray-500/20', icon: null }
      case ESTADOS.EN_JUEGO:
        return { label: 'En Juego', color: 'text-green-400', bgColor: 'bg-green-500/20', icon: <Play className="w-4 h-4" /> }
      case ESTADOS.PAUSADO:
        return { label: 'Pausado', color: 'text-yellow-400', bgColor: 'bg-yellow-500/20', icon: <Pause className="w-4 h-4" /> }
      case ESTADOS.ENTRETIEMPO:
        return { label: 'Entretiempo', color: 'text-blue-400', bgColor: 'bg-blue-500/20', icon: <Pause className="w-4 h-4" /> }
      case ESTADOS.TIEMPO_EXTRA:
        return { label: 'Tiempo Extra', color: 'text-purple-400', bgColor: 'bg-purple-500/20', icon: <Play className="w-4 h-4" /> }
      case ESTADOS.FINALIZADO:
        return { label: 'Finalizado', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: null }
      default:
        return { label: 'Desconocido', color: 'text-gray-400', bgColor: 'bg-gray-500/20', icon: null }
    }
  }
  
  const estadoInfo = getEstadoInfo()
  const tiempoExtra = tiempo > 5400 ? `+${Math.floor((tiempo - 5400) / 60)}` : null
  
  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={false}
        animate={{ scale: estado === ESTADOS.EN_JUEGO ? [1, 1.05, 1] : 1 }}
        transition={{ duration: 1, repeat: estado === ESTADOS.EN_JUEGO ? Infinity : 0, repeatType: 'loop' }}
        className={`flex items-center space-x-2 px-4 py-2 rounded-full ${estadoInfo.bgColor} mb-4`}
      >
        {estadoInfo.icon}
        <span className={`text-sm font-medium ${estadoInfo.color}`}>{estadoInfo.label}</span>
      </motion.div>
      
      <div className="relative">
        <div className="text-7xl font-bold text-white font-mono tracking-wider">
          {formatearTiempo(tiempo)}
        </div>
        
        {tiempoExtra && (
          <div className="absolute -top-2 -right-8 text-lg font-bold text-red-400">{tiempoExtra}</div>
        )}
      </div>
      
      <div className="mt-4 flex items-center space-x-4 text-xs text-white/40">
        <div className={`w-2 h-2 rounded-full ${tiempo >= 2700 ? 'bg-green-500' : 'bg-white/20'}`} />
        <span>PT (45')</span>
        <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${Math.min((tiempo / 5400) * 100, 100)}%` }} />
        </div>
        <span>ST (90')</span>
        <div className={`w-2 h-2 rounded-full ${tiempo >= 5400 ? 'bg-green-500' : 'bg-white/20'}`} />
      </div>
      
      <div className="mt-2 text-lg font-medium text-white/60">
        Minuto {Math.floor(tiempo / 60) + 1}
      </div>
    </div>
  )
}

export default Cronometro
