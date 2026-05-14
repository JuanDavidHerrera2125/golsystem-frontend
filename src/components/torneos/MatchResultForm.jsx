import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Trophy, 
  Target,
  Minus,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Swords
} from 'lucide-react'
import { matchService } from '../../services/matchService'

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 }
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 30 }
  },
  exit: { 
    opacity: 0, 
    scale: 0.95, 
    y: 20,
    transition: { duration: 0.2 }
  }
}

export const MatchResultForm = ({ match, onSuccess, onCancel }) => {
  const [golesLocal, setGolesLocal] = useState(0)
  const [golesVisitante, setGolesVisitante] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  if (!match) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (golesLocal < 0 || golesVisitante < 0) {
      setError('Los goles no pueden ser negativos')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      console.log('[MatchResultForm] Registrando resultado:', {
        matchId: match.id,
        golesLocal,
        golesVisitante
      })

      const result = await matchService.registrarResultado(
        match.id, 
        parseInt(golesLocal), 
        parseInt(golesVisitante)
      )

      console.log('[MatchResultForm] Resultado registrado:', result)
      
      setSuccess(true)
      
      setTimeout(() => {
        onSuccess?.()
      }, 1500)
      
    } catch (err) {
      console.error('[MatchResultForm] Error:', err)
      setError(err.response?.data?.error || err.message || 'Error al registrar resultado')
    } finally {
      setLoading(false)
    }
  }

  const getResultadoTexto = () => {
    if (golesLocal > golesVisitante) {
      return `Gana ${match.equipoLocal?.equipo?.nombre || 'Local'}`
    } else if (golesVisitante > golesLocal) {
      return `Gana ${match.equipoVisitante?.equipo?.nombre || 'Visitante'}`
    } else {
      return 'Empate'
    }
  }

  const getResultadoColor = () => {
    if (golesLocal > golesVisitante) return 'text-green-400'
    if (golesVisitante > golesLocal) return 'text-blue-400'
    return 'text-yellow-400'
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        variants={overlayVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
      >
        {/* Overlay */}
        <motion.div 
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={!loading ? onCancel : undefined}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-lg bg-slate-900/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-neon-green/20 to-neon-green/5 px-6 py-4 border-b border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-neon-green/20 rounded-lg">
                  <Trophy className="w-5 h-5 text-neon-green" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Registrar Resultado
                  </h3>
                  <p className="text-sm text-white/60">
                    Partido #{match.id}
                  </p>
                </div>
              </div>
              <button
                onClick={onCancel}
                disabled={loading}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5 text-white/60" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-400" />
                </div>
                <h4 className="text-xl font-semibold text-white mb-2">
                  ¡Resultado Registrado!
                </h4>
                <p className="text-white/60">
                  La tabla de posiciones se actualizó automáticamente
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Equipos */}
                <div className="flex items-center justify-between gap-4">
                  {/* Local */}
                  <div className="flex-1 text-center">
                    <div className="w-16 h-16 rounded-full bg-white/10 mx-auto mb-3 flex items-center justify-center">
                      {match.equipoLocal?.equipo?.escudo ? (
                        <img 
                          src={match.equipoLocal.equipo.escudo} 
                          alt="" 
                          className="w-14 h-14 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white/40 text-xs">LOC</span>
                      )}
                    </div>
                    <p className="font-medium text-white text-sm">
                      {match.equipoLocal?.equipo?.nombre || 'Local'}
                    </p>
                    <p className="text-xs text-white/50">Local</p>
                  </div>

                  {/* VS */}
                  <div className="flex flex-col items-center">
                    <Swords className="w-6 h-6 text-white/30 mb-2" />
                    <span className="text-xs text-white/40">vs</span>
                  </div>

                  {/* Visitante */}
                  <div className="flex-1 text-center">
                    <div className="w-16 h-16 rounded-full bg-white/10 mx-auto mb-3 flex items-center justify-center">
                      {match.equipoVisitante?.equipo?.escudo ? (
                        <img 
                          src={match.equipoVisitante.equipo.escudo} 
                          alt="" 
                          className="w-14 h-14 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white/40 text-xs">VIS</span>
                      )}
                    </div>
                    <p className="font-medium text-white text-sm">
                      {match.equipoVisitante?.equipo?.nombre || 'Visitante'}
                    </p>
                    <p className="text-xs text-white/50">Visitante</p>
                  </div>
                </div>

                {/* Inputs de Goles */}
                <div className="flex items-center justify-center gap-6">
                  <div className="text-center">
                    <label className="block text-sm text-white/60 mb-2">
                      Goles Local
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={golesLocal}
                      onChange={(e) => setGolesLocal(parseInt(e.target.value) || 0)}
                      className="w-24 h-16 text-center text-3xl font-bold bg-white/10 border-2 border-white/20 rounded-xl text-white focus:border-neon-green focus:outline-none transition-colors"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="text-2xl text-white/30 font-light">-</div>

                  <div className="text-center">
                    <label className="block text-sm text-white/60 mb-2">
                      Goles Visitante
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={golesVisitante}
                      onChange={(e) => setGolesVisitante(parseInt(e.target.value) || 0)}
                      className="w-24 h-16 text-center text-3xl font-bold bg-white/10 border-2 border-white/20 rounded-xl text-white focus:border-neon-green focus:outline-none transition-colors"
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Preview del resultado */}
                <div className={`text-center font-medium ${getResultadoColor()}`}>
                  {getResultadoTexto()}
                </div>

                {/* Error */}
                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-3 bg-neon-green/20 hover:bg-neon-green/30 text-neon-green rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Target className="w-5 h-5" />
                        Registrar Resultado
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default MatchResultForm
