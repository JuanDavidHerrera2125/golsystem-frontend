import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Radio, Clock, Activity, Play } from 'lucide-react'
import Card from '../ui/Button'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

/**
 * PartidosEnVivo - Dashboard de partidos en tiempo real
 * 
 * Features:
 * - Lista de partidos EN_JUEGO
 * - Marcador en tiempo real
 * - Tiempo transcurrido
 * - Acceso rápido al Match Center
 */

const PartidosEnVivo = ({ torneoId, onGestionarPartido }) => {
  const [partidosActivos, setPartidosActivos] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    if (torneoId) {
      cargarPartidosActivos()
      // Actualizar cada 30 segundos
      const interval = setInterval(cargarPartidosActivos, 30000)
      return () => clearInterval(interval)
    }
  }, [torneoId])
  
  const cargarPartidosActivos = async () => {
    try {
      setLoading(true)
      const { tournamentService } = await import('../../services/tournamentService')
      const partidos = await tournamentService.getPartidosActivos(torneoId)
      setPartidosActivos(partidos || [])
    } catch (error) {
      console.error('[PartidosEnVivo] Error cargando partidos:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const formatearTiempo = (segundos) => {
    const minutos = Math.floor(segundos / 60)
    const segs = segundos % 60
    return `${minutos.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`
  }
  
  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 text-neon-green"></div>
        </div>
      </Card>
    )
  }
  
  if (partidosActivos.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center space-x-3 text-white/40">
          <Activity className="w-5 h-5" />
          <p className="text-sm">No hay partidos en juego actualmente</p>
        </div>
      </Card>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <Radio className="w-5 h-5 text-red-500" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
        </div>
        <h3 className="font-bold text-white">En Vivo</h3>
        <Badge variant="error" className="text-xs animate-pulse">
          {partidosActivos.length} PARTIDO{partidosActivos.length !== 1 ? 'S' : ''}
        </Badge>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {partidosActivos.map((partido) => (
            <motion.div
              key={partido.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-gradient-to-r from-red-500/10 to-transparent border border-red-500/20 rounded-lg p-4"
            >
              <div className="flex items-center justify-between">
                {/* Equipo Local */}
                <div className="flex-1 text-center">
                  <p className="font-bold text-white text-lg">{partido.equipoLocalNombre}</p>
                  <p className="text-3xl font-bold text-white mt-1">{partido.golesLocal || 0}</p>
                </div>
                
                {/* Centro - Tiempo y VS */}
                <div className="px-6 text-center">
                  <div className="flex items-center justify-center space-x-2 text-red-400 mb-2">
                    <Clock className="w-4 h-4" />
                    <span className="font-mono font-bold">
                      {formatearTiempo(partido.tiempoTranscurrido || 0)}
                    </span>
                  </div>
                  <Badge variant="error" className="text-xs animate-pulse">
                    EN JUEGO
                  </Badge>
                </div>
                
                {/* Equipo Visitante */}
                <div className="flex-1 text-center">
                  <p className="font-bold text-white text-lg">{partido.equipoVisitanteNombre}</p>
                  <p className="text-3xl font-bold text-white mt-1">{partido.golesVisitante || 0}</p>
                </div>
              </div>
              
              {/* Acciones */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <div className="text-xs text-white/60">
                  {partido.faseNombre} • {partido.grupoNombre || 'Grupo único'}
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  icon={Play}
                  onClick={() => onGestionarPartido && onGestionarPartido(partido)}
                >
                  Ver Partido
                </Button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default PartidosEnVivo
