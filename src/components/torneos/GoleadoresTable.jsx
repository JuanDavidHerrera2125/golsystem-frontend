import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Target, User, Medal, X, Calendar, Clock, ArrowRight } from 'lucide-react'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Modal from '../ui/Modal'

/**
 * GoleadoresTable - Tabla de goleadores del torneo
 * 
 * Features:
 * - Ranking de goleadores específico del torneo
 * - Cantidad de goles
 * - Equipo
 * - Eficiencia (goles/partido)
 * - Indicador de posición
 * - Modal con detalle de cada gol del jugador
 */

const GoleadoresTable = ({ torneoId, refreshKey }) => {
  const [goleadores, setGoleadores] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedGoleador, setSelectedGoleador] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [usandoDatosLocales, setUsandoDatosLocales] = useState(false)

  useEffect(() => {
    if (torneoId) {
      cargarGoleadores()
    }
  }, [torneoId, refreshKey])
  
  const cargarGoleadores = async () => {
    try {
      setLoading(true)
      console.log(`[GoleadoresTable] Cargando goleadores para torneo ${torneoId}`)
      
      const { tournamentService } = await import('../../services/tournamentService')
      const data = await tournamentService.getGoleadores(torneoId)
      
      console.log(`[GoleadoresTable] Respuesta del backend:`, data)
      
      // Log detallado de cada goleador
      if (data && data.length > 0) {
        data.forEach((g, i) => {
          console.log(`[GoleadoresTable] Goleador ${i + 1}:`, {
            jugadorId: g.jugadorId,
            jugadorNombre: g.jugadorNombre,
            goles: g.goles,
            equipoNombre: g.equipoNombre,
            partidosJugados: g.partidosJugados,
            raw: g
          })
        })
      }
      
      // Si hay datos del backend, usarlos (pero verificar que tengan goles > 0)
      if (data && data.length > 0 && data.some(g => (g.goles || 0) > 0)) {
        console.log(`[GoleadoresTable] Usando ${data.length} goleadores del backend`)
        setUsandoDatosLocales(false)
        setGoleadores(data)
      } else {
        // Fallback: calcular goleadores localmente desde los partidos del torneo
        console.log('[GoleadoresTable] Backend vacío, calculando localmente...')
        setUsandoDatosLocales(true)
        await calcularGoleadoresLocalmente()
      }
    } catch (error) {
      console.error('[GoleadoresTable] Error cargando goleadores:', error)
      // En caso de error, intentar calcular localmente
      setUsandoDatosLocales(true)
      await calcularGoleadoresLocalmente()
    } finally {
      setLoading(false)
    }
  }

  // Calcular goleadores localmente desde los eventos de los partidos
  const calcularGoleadoresLocalmente = async () => {
    try {
      const { matchService } = await import('../../services/matchService')
      const { partidoService } = await import('../../services/partidoService')
      
      // Obtener todos los partidos del torneo
      const partidos = await matchService.getByTorneo(torneoId)
      console.log(`[GoleadoresTable] Partidos obtenidos:`, partidos?.length || 0)
      
      if (!partidos || partidos.length === 0) {
        setGoleadores([])
        return
      }

      // Mapa para acumular goles por jugador
      const golesPorJugador = new Map()
      const detallesPorJugador = new Map()

      // Procesar cada partido
      for (let idx = 0; idx < partidos.length; idx++) {
        const partido = partidos[idx]
        console.log(`[GoleadoresTable] Partido ${idx + 1}:`, {
          id: partido.id,
          estado: partido.estado,
          tieneEventos: !!partido.eventos,
          numEventos: partido.eventos?.length || 0,
          golesLocal: partido.golesLocal,
          golesVisitante: partido.golesVisitante
        })
        
        // Intentar obtener eventos de diferentes propiedades posibles
        let eventos = partido.eventos || partido.eventoList || partido.eventosPartido || []
        
        // Si no hay eventos en el partido, intentar obtenerlos por separado
        if (!eventos || eventos.length === 0) {
          try {
            console.log(`[GoleadoresTable] Obteniendo eventos para partido ${partido.id}...`)
            eventos = await matchService.getEventos(partido.id)
            console.log(`[GoleadoresTable] Eventos obtenidos (matchService):`, eventos?.length || 0)
          } catch (e) {
            console.log(`[GoleadoresTable] matchService falló, intentando partidoService...`)
            try {
              eventos = await partidoService.getEventos(partido.id)
              console.log(`[GoleadoresTable] Eventos obtenidos (partidoService):`, eventos?.length || 0)
            } catch (e2) {
              console.log(`[GoleadoresTable] No se pudieron obtener eventos para partido ${partido.id}`)
            }
          }
        }
        
        if (!eventos || eventos.length === 0) {
          console.log(`[GoleadoresTable] Partido ${partido.id} sin eventos`)
          continue
        }
        
        console.log(`[GoleadoresTable] Procesando ${eventos.length} eventos del partido ${partido.id}`)
        
        eventos.forEach(evento => {
          console.log(`[GoleadoresTable] Evento:`, {
            tipo: evento.tipo || evento.tipoEvento,
            jugadorId: evento.jugadorId,
            minuto: evento.minuto
          })
          // Solo contar eventos de tipo GOL
          if (evento.tipo === 'GOL' || evento.tipoEvento === 'GOL') {
            const jugadorId = evento.jugadorId
            if (!jugadorId) return

            // Acumular goles
            const golesActuales = golesPorJugador.get(jugadorId) || { 
              jugadorId, 
              goles: 0,
              jugadorNombre: evento.jugadorNombre || `${evento.jugador?.nombres || ''} ${evento.jugador?.apellidos || ''}`.trim() || 'Jugador',
              equipoNombre: evento.equipoNombre || partido.equipoLocal?.nombre || partido.equipoVisitante?.nombre || 'Equipo',
              dorsal: evento.jugador?.dorsal,
              fotoUrl: evento.jugador?.fotoUrl,
              partidosJugados: new Set()
            }
            golesActuales.goles += 1
            golesActuales.partidosJugados.add(partido.id)
            golesPorJugador.set(jugadorId, golesActuales)

            // Guardar detalle del gol
            const detalles = detallesPorJugador.get(jugadorId) || []
            detalles.push({
              minuto: evento.minuto || 0,
              rivalNombre: partido.equipoLocalId === evento.equipoId ? partido.equipoVisitante?.nombre : partido.equipoLocal?.nombre,
              rivalAbreviado: partido.equipoLocalId === evento.equipoId ? partido.equipoVisitante?.abreviatura : partido.equipoLocal?.abreviatura,
              resultado: `${partido.golesLocal}-${partido.golesVisitante}`,
              fecha: partido.fecha,
              tipoGol: evento.tipoGol || 'NORMAL'
            })
            detallesPorJugador.set(jugadorId, detalles)
          }
        })
      }

      // Convertir a array y ordenar
      const goleadoresCalculados = Array.from(golesPorJugador.values())
        .map(g => ({
          ...g,
          partidosJugados: g.partidosJugados.size,
          detallesGoles: detallesPorJugador.get(g.jugadorId) || []
        }))
        .sort((a, b) => b.goles - a.goles)
        .slice(0, 10) // Top 10

      console.log(`[GoleadoresTable] Goleadores calculados localmente:`, goleadoresCalculados)
      setGoleadores(goleadoresCalculados)
    } catch (error) {
      console.error('[GoleadoresTable] Error calculando goleadores localmente:', error)
      setGoleadores([])
    }
  }
  
  const getPosicionIcon = (index) => {
    switch (index) {
      case 0:
        return <Medal className="w-5 h-5 text-yellow-400" />
      case 1:
        return <Medal className="w-5 h-5 text-gray-400" />
      case 2:
        return <Medal className="w-5 h-5 text-orange-400" />
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-white/40 font-bold">{index + 1}</span>
    }
  }
  
  const getPosicionStyle = (index) => {
    switch (index) {
      case 0:
        return 'bg-yellow-500/10 border-yellow-500/30'
      case 1:
        return 'bg-gray-500/10 border-gray-500/30'
      case 2:
        return 'bg-orange-500/10 border-orange-500/30'
      default:
        return 'bg-white/5 border-white/10'
    }
  }

  const handleGoleadorClick = (goleador) => {
    setSelectedGoleador(goleador)
    setShowDetailModal(true)
  }

  const closeModal = () => {
    setShowDetailModal(false)
    setSelectedGoleador(null)
  }
  
  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green"></div>
        </div>
      </Card>
    )
  }
  
  if (goleadores.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Target className="w-12 h-12 mx-auto text-white/20 mb-3" />
        <p className="text-white/60">Aún no hay goles registrados en este torneo</p>
        <p className="text-sm text-white/40 mt-2">
          Los goles aparecerán aquí cuando se registren en el Match Center
        </p>
      </Card>
    )
  }
  
  return (
    <Card className="overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-neon-green/10 to-transparent border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Trophy className="w-5 h-5 text-neon-green" />
            <h3 className="font-bold text-white">Tabla de Goleadores</h3>
            <Badge variant="primary" className="text-xs">
              {goleadores.reduce((sum, g) => sum + g.goles, 0)} goles
            </Badge>
          </div>
          {usandoDatosLocales && (
            <Badge variant="outline" className="text-xs text-yellow-400 border-yellow-400/30">
              Calculado desde partidos
            </Badge>
          )}
        </div>
        <div className="mt-2 text-xs text-white/50">
          Haz clic en un jugador para ver el detalle de sus goles
        </div>
      </div>
      
      <div className="divide-y divide-white/10">
        {goleadores.map((goleador, index) => (
          <motion.div
            key={goleador.jugadorId || index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`p-4 border-l-4 ${getPosicionStyle(index)} cursor-pointer hover:bg-white/5 transition-colors`}
            onClick={() => handleGoleadorClick(goleador)}
          >
            <div className="flex items-center space-x-4">
              {/* Posición */}
              <div className="flex-shrink-0 w-8">
                {getPosicionIcon(index)}
              </div>
              
              {/* Jugador */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium text-white truncate hover:text-neon-green transition-colors">
                    {goleador.jugadorNombre || 'Jugador'}
                  </h4>
                  {goleador.dorsal && (
                    <span className="text-xs text-white/40">
                      #{goleador.dorsal}
                    </span>
                  )}
                </div>
                <p className="text-sm text-white/60">
                  {goleador.equipoNombre || 'Equipo'}
                </p>
              </div>
              
              {/* Estadísticas */}
              <div className="flex items-center space-x-4 text-right">
                <div>
                  <div className="flex items-center space-x-1">
                    <Target className="w-4 h-4 text-neon-green" />
                    <span className="text-2xl font-bold text-white">
                      {goleador.goles}
                    </span>
                  </div>
                  <p className="text-xs text-white/40">
                    {goleador.partidosJugados || 0} partidos
                  </p>
                </div>
                
                {goleador.partidosJugados > 0 && (
                  <div className="hidden sm:block">
                    <Badge variant="outline" className="text-xs">
                      {(goleador.goles / goleador.partidosJugados).toFixed(2)} x partido
                    </Badge>
                  </div>
                )}
              </div>
            </div>
            
            {/* Detalles de goles (si hay) */}
            {goleador.detallesGoles && goleador.detallesGoles.length > 0 && (
              <div className="mt-2 pl-12 flex flex-wrap gap-2">
                {goleador.detallesGoles.slice(0, 5).map((gol, i) => (
                  <span key={i} className="text-xs bg-white/5 px-2 py-1 rounded text-white/60">
                    {gol.minuto}' vs {gol.rivalAbreviado || 'Rival'}
                  </span>
                ))}
                {goleador.detallesGoles.length > 5 && (
                  <span className="text-xs text-white/40">
                    +{goleador.detallesGoles.length - 5} más
                  </span>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Modal de Detalle de Goleador */}
      <AnimatePresence>
        {showDetailModal && selectedGoleador && (
          <Modal
            isOpen={showDetailModal}
            onClose={closeModal}
            title={`Detalle de Goles - ${selectedGoleador.jugadorNombre}`}
            size="lg"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="space-y-6"
            >
              {/* Header con info del jugador */}
              <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-neon-green/10 to-transparent rounded-lg">
                {selectedGoleador.fotoUrl ? (
                  <img 
                    src={selectedGoleador.fotoUrl} 
                    alt={selectedGoleador.jugadorNombre}
                    className="w-16 h-16 rounded-full object-cover border-2 border-neon-green"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedGoleador.jugadorNombre}</h3>
                  <p className="text-white/60">{selectedGoleador.equipoNombre}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <Badge variant="primary" className="text-sm">
                      <Target className="w-3 h-3 mr-1" />
                      {selectedGoleador.goles} goles
                    </Badge>
                    <Badge variant="outline" className="text-sm">
                      {selectedGoleador.partidosJugados || 0} partidos
                    </Badge>
                    {selectedGoleador.partidosJugados > 0 && (
                      <Badge variant="outline" className="text-sm text-neon-green">
                        {(selectedGoleador.goles / selectedGoleador.partidosJugados).toFixed(2)} x partido
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Lista de goles detallada */}
              {selectedGoleador.detallesGoles && selectedGoleador.detallesGoles.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-white/80 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Goles marcados en este torneo
                  </h4>
                  <div className="max-h-80 overflow-y-auto space-y-2">
                    {selectedGoleador.detallesGoles.map((gol, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 bg-white/5 rounded-lg border border-white/10 hover:border-neon-green/30 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            {/* Número del gol */}
                            <div className="w-8 h-8 bg-neon-green/20 rounded-full flex items-center justify-center">
                              <span className="text-neon-green font-bold text-sm">{index + 1}</span>
                            </div>
                            
                            {/* Info del gol */}
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-white">vs {gol.rivalNombre || gol.rivalAbreviado || 'Rival'}</span>
                                {gol.resultado && (
                                  <span className="text-sm text-white/60">({gol.resultado})</span>
                                )}
                              </div>
                              <div className="flex items-center space-x-3 text-xs text-white/50">
                                <span className="flex items-center">
                                  <Clock className="w-3 h-3 mr-1" />
                                  Minuto {gol.minuto}'
                                </span>
                                {gol.fecha && (
                                  <span className="flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {new Date(gol.fecha).toLocaleDateString('es-CO')}
                                  </span>
                                )}
                                {gol.tipoGol && gol.tipoGol !== 'NORMAL' && (
                                  <Badge variant="outline" className="text-xs">
                                    {gol.tipoGol}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Marcador */}
                          {gol.marcador && (
                            <div className="text-right">
                              <span className="text-lg font-bold text-neon-green">{gol.marcador}</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 text-white/20 mx-auto mb-3" />
                  <p className="text-white/60">No hay detalles de goles disponibles</p>
                  <p className="text-sm text-white/40 mt-1">
                    Los detalles se registran automáticamente en el Match Center
                  </p>
                </div>
              )}

              {/* Botón cerrar */}
              <div className="flex justify-end pt-4 border-t border-white/10">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </Modal>
        )}
      </AnimatePresence>
    </Card>
  )
}

export default GoleadoresTable
