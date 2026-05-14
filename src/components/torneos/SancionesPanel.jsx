import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Ban, UserX, Info } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'

/**
 * SancionesPanel - Muestra jugadores suspendidos y sanciones activas
 * 
 * Features:
 * - Lista de jugadores suspendidos
 * - Tipo de sanción (tarjeta roja, acumulación)
 * - Partidos restantes de suspensión
 * - Indicador visual en rojo
 */

const SancionesPanel = ({ torneoId }) => {
  const [sanciones, setSanciones] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    if (torneoId) {
      cargarSanciones()
    }
  }, [torneoId])
  
  const cargarSanciones = async () => {
    try {
      setLoading(true)
      const { sancionService } = await import('../../services/sancionService')
      const data = await sancionService.getByTorneo(torneoId)
      setSanciones(data || [])
    } catch (error) {
      console.error('[SancionesPanel] Error cargando sanciones:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const getTipoSancionLabel = (tipo) => {
    switch (tipo) {
      case 'TARJETA_ROJA':
        return { label: 'Tarjeta Roja', color: 'red', icon: Ban }
      case 'ACUMULACION_AMARILLAS':
        return { label: '2 Amarillas', color: 'yellow', icon: AlertTriangle }
      case 'SANCION_DIRECTA':
        return { label: 'Sanción Disciplinaria', color: 'orange', icon: UserX }
      default:
        return { label: 'Sanción', color: 'gray', icon: Ban }
    }
  }
  
  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
        </div>
      </Card>
    )
  }
  
  if (sanciones.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center space-x-3 text-white/60">
          <Info className="w-5 h-5" />
          <p className="text-sm">No hay sanciones activas en este torneo</p>
        </div>
      </Card>
    )
  }
  
  return (
    <Card className="overflow-hidden">
      <div className="p-4 bg-red-500/10 border-b border-red-500/20">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <h3 className="font-bold text-white">Jugadores Sancionados</h3>
          <Badge variant="error" className="text-xs">
            {sanciones.length} activa{sanciones.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </div>
      
      <div className="divide-y divide-white/10">
        {sanciones.map((sancion, index) => {
          const tipoInfo = getTipoSancionLabel(sancion.tipo)
          const IconComponent = tipoInfo.icon
          const partidosRestantes = sancion.cantidadFechas - sancion.fechasCumplidas
          
          return (
            <motion.div
              key={sancion.id || index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 hover:bg-white/5"
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg bg-${tipoInfo.color}-500/20`}>
                  <IconComponent className={`w-4 h-4 text-${tipoInfo.color}-400`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-white truncate">
                      {sancion.jugadorNombre || 'Jugador'}
                    </h4>
                    <Badge 
                      variant={partidosRestantes > 0 ? 'error' : 'success'}
                      className="text-xs"
                    >
                      {partidosRestantes > 0 
                        ? `${partidosRestantes} partido${partidosRestantes !== 1 ? 's' : ''}` 
                        : 'Cumplida'}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-white/60 mt-1">
                    {sancion.equipoNombre || 'Equipo'}
                  </p>
                  
                  <div className="flex items-center space-x-3 mt-2 text-xs">
                    <span className={`text-${tipoInfo.color}-400`}>
                      {tipoInfo.label}
                    </span>
                    <span className="text-white/40">•</span>
                    <span className="text-white/40">
                      Partido vs {sancion.rivalNombre || 'Rival'}
                    </span>
                    {sancion.minuto && (
                      <>
                        <span className="text-white/40">•</span>
                        <span className="text-white/40">
                          Min {sancion.minuto}'
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </Card>
  )
}

export default SancionesPanel
