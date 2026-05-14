import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Play,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trophy,
  Swords,
  ChevronRight,
  CalendarDays
} from 'lucide-react'
import { matchService } from '../../services/matchService'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const matchVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: 'spring', stiffness: 100 }
  }
}

const estadosConfig = {
  PROGRAMADO: {
    label: 'Programado',
    color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    icon: Calendar
  },
  EN_JUEGO: {
    label: 'En Juego',
    color: 'bg-green-500/20 text-green-400 border-green-500/30 animate-pulse',
    icon: Play
  },
  FINALIZADO: {
    label: 'Finalizado',
    color: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    icon: CheckCircle2
  },
  SUSPENDIDO: {
    label: 'Suspendido',
    color: 'bg-red-500/20 text-red-400 border-red-500/30',
    icon: AlertCircle
  }
}

export const FixtureView = ({ 
  grupoId, 
  faseId,
  grupoNombre,
  onRegistrarResultado,
  canEdit = false
}) => {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (grupoId) {
      loadMatches()
    }
  }, [grupoId])

  const loadMatches = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await matchService.getByGrupo(grupoId)
      setMatches(data || [])
    } catch (err) {
      console.error('[FixtureView] Error cargando partidos:', err)
      setError('Error al cargar los partidos')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerarFixture = async (formato = 'SOLO_IDA') => {
    try {
      setGenerating(true)
      setError('')
      await matchService.generarFixtureGrupo(grupoId, formato)
      await loadMatches()
    } catch (err) {
      console.error('[FixtureView] Error generando fixture:', err)
      setError(err.response?.data?.error || 'Error al generar fixture')
    } finally {
      setGenerating(false)
    }
  }

  // Agrupar partidos por fecha
  const matchesByDate = matches.reduce((acc, match) => {
    const dateKey = match.fecha 
      ? format(new Date(match.fecha), 'yyyy-MM-dd')
      : 'Sin fecha'
    
    if (!acc[dateKey]) {
      acc[dateKey] = []
    }
    acc[dateKey].push(match)
    return acc
  }, {})

  // Ordenar fechas
  const sortedDates = Object.keys(matchesByDate).sort((a, b) => {
    if (a === 'Sin fecha') return 1
    if (b === 'Sin fecha') return -1
    return new Date(a) - new Date(b)
  })

  const getEstadoConfig = (estado) => {
    return estadosConfig[estado] || estadosConfig.PROGRAMADO
  }

  if (loading) {
    return (
      <div className="bg-white/5 rounded-xl p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-8 h-8 text-neon-green animate-spin" />
        </div>
      </div>
    )
  }

  if (matches.length === 0) {
    return (
      <div className="bg-white/5 rounded-xl p-8 text-center">
        <CalendarDays className="w-16 h-16 text-white/20 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No hay partidos programados</h3>
        <p className="text-white/60 mb-4">Genere el fixture para crear el calendario de partidos</p>
        
        {canEdit && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => handleGenerarFixture('SOLO_IDA')}
              disabled={generating}
              className="px-6 py-3 bg-neon-green/20 hover:bg-neon-green/30 text-neon-green rounded-xl font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Generando...</>
              ) : (
                <><Swords className="w-5 h-5" /> Generar Fixture (Solo Ida)</>
              )}
            </button>
            <button
              onClick={() => handleGenerarFixture('IDA_Y_VUELTA')}
              disabled={generating}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Generando...</>
              ) : (
                <><CalendarDays className="w-5 h-5" /> Generar Ida y Vuelta</>
              )}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white/5 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-neon-green" />
          <h3 className="text-lg font-semibold text-white">
            Fixture - {grupoNombre || 'Grupo'}
          </h3>
          <span className="px-3 py-1 bg-white/10 rounded-full text-sm text-white/60">
            {matches.length} partidos
          </span>
        </div>
        
        {canEdit && (
          <div className="flex gap-2">
            <button
              onClick={() => handleGenerarFixture('SOLO_IDA')}
              disabled={generating}
              className="px-4 py-2 bg-neon-green/20 hover:bg-neon-green/30 text-neon-green rounded-lg text-sm font-medium transition-all disabled:opacity-50"
            >
              {generating ? '...' : 'Regenerar'}
            </button>
          </div>
        )}
      </div>

      {/* Fechas */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {sortedDates.map((dateKey) => (
          <div key={dateKey} className="bg-white/5 rounded-xl overflow-hidden">
            {/* Header de Fecha */}
            <div className="bg-white/10 px-4 py-2 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-white/60" />
              <span className="text-sm font-medium text-white/80">
                {dateKey === 'Sin fecha' 
                  ? 'Fecha por definir' 
                  : format(new Date(dateKey), "EEEE d 'de' MMMM", { locale: es })
                }
              </span>
            </div>

            {/* Partidos de la fecha */}
            <div className="divide-y divide-white/5">
              {matchesByDate[dateKey].map((match) => {
                const estadoConfig = getEstadoConfig(match.estado)
                const EstadoIcon = estadoConfig.icon
                const isFinalizado = match.estado === 'FINALIZADO'
                const canRegisterResult = canEdit && match.estado === 'PROGRAMADO'

                return (
                  <motion.div
                    key={match.id}
                    variants={matchVariants}
                    className="p-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Estado */}
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${estadoConfig.color} flex items-center gap-1`}>
                        <EstadoIcon className="w-3 h-3" />
                        {estadoConfig.label}
                      </div>

                      {/* Hora */}
                      {match.fecha && (
                        <div className="flex items-center gap-1 text-white/50 text-sm">
                          <Clock className="w-4 h-4" />
                          {format(new Date(match.fecha), 'HH:mm')}
                        </div>
                      )}

                      {/* Equipos y Marcador */}
                      <div className="flex-1 flex items-center justify-center gap-4">
                        {/* Local */}
                        <div className="flex items-center gap-3 flex-1 justify-end">
                          <span className="font-medium text-white text-right">
                            {match.equipoLocal?.equipo?.nombre || 'Local'}
                          </span>
                          {match.equipoLocal?.equipo?.escudo ? (
                            <img 
                              src={match.equipoLocal.equipo.escudo} 
                              alt="" 
                              className="w-10 h-10 rounded-full object-cover bg-white/10"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                              <span className="text-white/40 text-xs">LOC</span>
                            </div>
                          )}
                        </div>

                        {/* Marcador */}
                        <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl">
                          {isFinalizado ? (
                            <>
                              <span className="text-2xl font-bold text-white w-8 text-center">
                                {match.golesLocal || 0}
                              </span>
                              <span className="text-white/40">-</span>
                              <span className="text-2xl font-bold text-white w-8 text-center">
                                {match.golesVisitante || 0}
                              </span>
                            </>
                          ) : (
                            <span className="text-lg font-medium text-white/40 px-4">
                              vs
                            </span>
                          )}
                        </div>

                        {/* Visitante */}
                        <div className="flex items-center gap-3 flex-1">
                          {match.equipoVisitante?.equipo?.escudo ? (
                            <img 
                              src={match.equipoVisitante.equipo.escudo} 
                              alt="" 
                              className="w-10 h-10 rounded-full object-cover bg-white/10"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                              <span className="text-white/40 text-xs">VIS</span>
                            </div>
                          )}
                          <span className="font-medium text-white">
                            {match.equipoVisitante?.equipo?.nombre || 'Visitante'}
                          </span>
                        </div>
                      </div>

                      {/* Acciones */}
                      {canRegisterResult && onRegistrarResultado && (
                        <button
                          onClick={() => onRegistrarResultado(match)}
                          className="px-4 py-2 bg-neon-green/20 hover:bg-neon-green/30 text-neon-green rounded-lg text-sm font-medium transition-all flex items-center gap-2"
                        >
                          <Trophy className="w-4 h-4" />
                          Cargar Resultado
                        </button>
                      )}

                      {isFinalizado && (
                        <div className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs">
                          Final
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        ))}
      </motion.div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400">
          {error}
        </div>
      )}
    </div>
  )
}

export default FixtureView
