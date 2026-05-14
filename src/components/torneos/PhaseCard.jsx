import React from 'react'
import { motion } from 'framer-motion'
import { Trophy, Play, Lock, CheckCircle, ArrowRight, AlertCircle, Trash2 } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

const PhaseCard = ({ phase, onActivate, onClose, onAdvance, onDelete, canAdvance, loading }) => {
  const getEstadoColor = (estado) => {
    switch (estado?.toLowerCase()) {
      case 'configuracion':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'en_curso':
        return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'finalizada':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
  }

  const getEstadoLabel = (estado) => {
    switch (estado?.toLowerCase()) {
      case 'configuracion':
        return 'Configuración'
      case 'en_curso':
        return 'En Curso'
      case 'finalizada':
        return 'Finalizada'
      default:
        return estado || 'Desconocido'
    }
  }

  const getTipoFaseLabel = (tipo) => {
    switch (tipo) {
      case 'GRUPOS':
        return 'Fase de Grupos'
      case 'ELIMINACION_DIRECTA':
        return 'Eliminación Directa'
      default:
        return tipo || 'Grupos'
    }
  }

  const canActivate = phase?.estado?.toLowerCase() === 'configuracion' && phase?.puedeActivarse
  const canClose = phase?.estado?.toLowerCase() === 'en_curso' && phase?.puedeCerrarse
  const canDelete = phase?.estado?.toLowerCase() === 'configuracion' && onDelete

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`${phase?.estado?.toLowerCase() === 'en_curso' ? 'animate-glow' : ''}`}>
        <Card.Content>
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                phase?.estado?.toLowerCase() === 'en_curso'
                  ? 'bg-gradient-to-br from-neon-green to-green-500'
                  : phase?.estado?.toLowerCase() === 'finalizada'
                  ? 'bg-gradient-to-br from-electric-blue to-blue-500'
                  : 'bg-white/10'
              }`}>
                <Trophy className="w-7 h-7 text-white" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h4 className="font-bold text-white text-lg">
                    Fase {phase?.numeroFase}
                  </h4>
                  <Badge variant="outline" className={getEstadoColor(phase?.estado)}>
                    {getEstadoLabel(phase?.estado)}
                  </Badge>
                </div>
                
                <p className="text-sm text-white/80 mb-2">
                  {getTipoFaseLabel(phase?.tipoFase)}
                </p>
                
                {phase?.cantidadGrupos && (
                  <p className="text-sm text-white/60">
                    {phase.cantidadGrupos} grupo(s) • {phase?.equiposClasificadosPorGrupo || 0} clasificados por grupo
                  </p>
                )}
                
                {phase?.formatoEncuentro && (
                  <p className="text-sm text-white/60">
                    Formato: {phase.formatoEncuentro}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end space-y-2">
              {phase?.estado?.toLowerCase() === 'en_curso' && (
                <div className="text-right">
                  <p className="text-xs text-white/60">Progreso</p>
                  <p className="text-sm font-bold text-neon-green">
                    {phase?.porcentajeAvance || 0}%
                  </p>
                  <p className="text-xs text-white/60">
                    {phase?.partidosFinalizados || 0}/{phase?.totalPartidos || 0} partidos
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Acciones */}
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {phase?.bloqueadaParaEdicion && (
                <div className="flex items-center space-x-1 text-xs text-orange-400">
                  <Lock className="w-3 h-3" />
                  <span>Bloqueada para edición</span>
                </div>
              )}
              
              {phase?.estado?.toLowerCase() === 'configuracion' && !phase?.puedeActivarse && (
                <div className="flex items-center space-x-1 text-xs text-yellow-400">
                  <AlertCircle className="w-3 h-3" />
                  <span>Incompleta</span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {canActivate && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={Play}
                  onClick={() => onActivate(phase.id)}
                  loading={loading}
                  disabled={loading}
                >
                  Activar Fase
                </Button>
              )}
              
              {canClose && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={CheckCircle}
                  onClick={() => onClose(phase.id)}
                  loading={loading}
                  disabled={loading}
                >
                  Cerrar Fase
                </Button>
              )}
              
              {phase?.estado?.toLowerCase() === 'finalizada' && canAdvance && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={ArrowRight}
                  onClick={() => onAdvance(phase.torneoId)}
                  loading={loading}
                  disabled={loading}
                >
                  Siguiente Fase
                </Button>
              )}
              
              {canDelete && (
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => onDelete(phase.id)}
                  loading={loading}
                  disabled={loading}
                  title="Eliminar fase (solo disponible en configuración)"
                >
                  Eliminar
                </Button>
              )}
            </div>
          </div>

          {/* Equipos asignados a la fase */}
          {phase?.equipos && phase.equipos.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-xs text-white/60 mb-2">Equipos en esta fase ({phase.equipos.length})</p>
              <div className="flex flex-wrap gap-2">
                {phase.equipos.slice(0, 8).map((equipo) => (
                  <div 
                    key={equipo.id} 
                    className="flex items-center space-x-1 bg-white/5 px-2 py-1 rounded-full"
                  >
                    {equipo.logoUrl && (
                      <img 
                        src={equipo.logoUrl} 
                        alt={equipo.nombre}
                        className="w-4 h-4 rounded-full object-cover"
                      />
                    )}
                    <span className="text-xs text-white/80 truncate max-w-[80px]">
                      {equipo.nombre}
                    </span>
                  </div>
                ))}
                {phase.equipos.length > 8 && (
                  <span className="text-xs text-white/60 px-2 py-1">
                    +{phase.equipos.length - 8} más
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Métricas adicionales */}
          {phase?.estado?.toLowerCase() === 'en_curso' && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-white/60">Equipos</p>
                  <p className="text-sm font-bold text-white">{phase?.equipos?.length || phase?.totalEquipos || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Partidos Totales</p>
                  <p className="text-sm font-bold text-white">{phase?.totalPartidos || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Finalizados</p>
                  <p className="text-sm font-bold text-green-400">{phase?.partidosFinalizados || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Pendientes</p>
                  <p className="text-sm font-bold text-orange-400">{phase?.partidosPendientes || 0}</p>
                </div>
              </div>
            </div>
          )}
        </Card.Content>
      </Card>
    </motion.div>
  )
}

export default PhaseCard
