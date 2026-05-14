import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Trophy,
  Target,
  Shield,
  Swords,
  Minus,
  TrendingUp,
  AlertCircle,
  Loader2,
  Calculator
} from 'lucide-react'
import { standingsService } from '../../services/standingsService'
import { matchService } from '../../services/matchService'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
}

const rowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { type: 'spring', stiffness: 100 }
  }
}

export const GroupStandings = ({ grupoId, grupoNombre, equipos = [], refreshKey }) => {
  const [standings, setStandings] = useState([])
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [usandoCalculadoLocal, setUsandoCalculadoLocal] = useState(false)

  useEffect(() => {
    if (grupoId) {
      loadStandings()
    }
  }, [grupoId, refreshKey])

  const loadStandings = async () => {
    try {
      setLoading(true)
      setError('')
      setUsandoCalculadoLocal(false)

      // Cargar standings del backend y partidos en paralelo
      const [standingsData, matchesData] = await Promise.all([
        standingsService.getByGrupo(grupoId).catch(() => []),
        matchService.getByGrupo(grupoId).catch(() => [])
      ])

      setMatches(matchesData || [])

      // Calcular estadísticas localmente basándose en partidos FINALIZADOS
      const estadisticasCalculadas = calcularEstadisticasLocal(matchesData || [], equipos)
      
      // Contar partidos finalizados
      const partidosFinalizados = (matchesData || []).filter(p => p.estado === 'FINALIZADO').length

      // Siempre preferir datos calculados localmente cuando hay partidos finalizados
      // El backend puede tener datos desactualizados o incorrectos
      if (partidosFinalizados > 0 && estadisticasCalculadas.length > 0) {
        console.log('[GroupStandings] Usando datos calculados localmente desde', partidosFinalizados, 'partidos finalizados')
        setStandings(estadisticasCalculadas)
        setUsandoCalculadoLocal(true)
      } else if (standingsData && standingsData.length > 0) {
        console.log('[GroupStandings] Usando datos del backend (no hay partidos finalizados)')
        setStandings(standingsData)
        setUsandoCalculadoLocal(false)
      } else {
        setStandings([])
      }
    } catch (err) {
      console.error('[GroupStandings] Error cargando tabla:', err)
      setError('Error al cargar la tabla de posiciones')
    } finally {
      setLoading(false)
    }
  }

  // Calcular estadísticas localmente desde partidos finalizados
  const calcularEstadisticasLocal = (partidos, equiposGrupo) => {
    const stats = {}
    const partidosProcesados = new Set() // Evitar duplicados

    // Inicializar estadísticas para cada equipo
    equiposGrupo.forEach(eq => {
      const equipoId = eq.id
      stats[equipoId] = {
        equipoTorneo: eq,
        equipoId: equipoId,
        pj: 0, pg: 0, pe: 0, pp: 0,
        gf: 0, gc: 0, dg: 0, pts: 0
      }
    })

    console.log('[GroupStandings] Equipos inicializados:', Object.keys(stats))
    console.log('[GroupStandings] Partidos a procesar:', partidos.length)

    // Procesar solo partidos FINALIZADOS
    partidos.forEach(partido => {
      if (partido.estado !== 'FINALIZADO') return
      
      // Evitar procesar el mismo partido dos veces
      if (partidosProcesados.has(partido.id)) {
        console.warn('[GroupStandings] Partido duplicado ignorado:', partido.id)
        return
      }
      partidosProcesados.add(partido.id)

      const localId = partido.equipoLocal?.id
      const visitanteId = partido.equipoVisitante?.id
      const golesLocal = partido.golesLocal ?? 0
      const golesVisitante = partido.golesVisitante ?? 0

      console.log(`[GroupStandings] Procesando partido ${partido.id}:`, {
        localId, visitanteId, golesLocal, golesVisitante,
        localEncontrado: !!stats[localId],
        visitanteEncontrado: !!stats[visitanteId]
      })

      if (!localId || !visitanteId) {
        console.warn('[GroupStandings] Partido sin IDs de equipos:', partido.id)
        return
      }
      
      if (!stats[localId] || !stats[visitanteId]) {
        console.warn('[GroupStandings] Equipos no encontrados en stats:', { localId, visitanteId })
        return
      }

      // Actualizar partidos jugados
      stats[localId].pj += 1
      stats[visitanteId].pj += 1

      // Actualizar goles
      stats[localId].gf += golesLocal
      stats[localId].gc += golesVisitante
      stats[visitanteId].gf += golesVisitante
      stats[visitanteId].gc += golesLocal

      // Determinar resultado y actualizar puntos
      if (golesLocal > golesVisitante) {
        // Gana local
        stats[localId].pg += 1
        stats[localId].pts += 3
        stats[visitanteId].pp += 1
      } else if (golesVisitante > golesLocal) {
        // Gana visitante
        stats[visitanteId].pg += 1
        stats[visitanteId].pts += 3
        stats[localId].pp += 1
      } else {
        // Empate
        stats[localId].pe += 1
        stats[localId].pts += 1
        stats[visitanteId].pe += 1
        stats[visitanteId].pts += 1
      }
    })
    
    console.log('[GroupStandings] Stats finales:', stats)

    // Calcular diferencia de gol y ordenar por puntos
    return Object.values(stats).map(stat => ({
      ...stat,
      dg: stat.gf - stat.gc
    })).sort((a, b) => {
      // Ordenar por: 1) Puntos, 2) Diferencia de gol, 3) Goles a favor
      if (b.pts !== a.pts) return b.pts - a.pts
      if (b.dg !== a.dg) return b.dg - a.dg
      return b.gf - a.gf
    })
  }

  // Verificar si los datos del backend son consistentes con los calculados
  const verificarConsistencia = (backendData, calculadoData) => {
    if (!backendData || backendData.length === 0) return false
    if (calculadoData.length === 0) return true // No hay partidos, usar backend

    // Comparar algunos valores clave
    const totalPartidosBackend = backendData.reduce((sum, s) => sum + (s.pj || 0), 0)
    const totalPartidosCalculado = calculadoData.reduce((sum, s) => sum + s.pj, 0)

    // Si hay diferencia significativa en partidos jugados, usar datos calculados
    if (totalPartidosCalculado > totalPartidosBackend) {
      console.log(`[GroupStandings] Inconsistencia detectada: ${totalPartidosCalculado} partidos calculados vs ${totalPartidosBackend} en backend`)
      return false
    }

    return true
  }

  // Enriquecer datos con info de equipos si no viene del backend
  const enrichedStandings = standings.map((standing, index) => {
    // Intentar obtener el ID del equipo de diferentes formas según la estructura
    const equipoId = standing.equipoTorneo?.id || standing.equipoId
    const equipoInfo = equipos.find(e => e.id === equipoId)
    
    // Buscar el nombre en diferentes ubicaciones según la estructura de datos
    const nombreEquipo = equipoInfo?.equipo?.nombre 
      || equipoInfo?.nombre 
      || standing.equipoTorneo?.equipo?.nombre 
      || standing.equipoTorneo?.nombre
      || 'Equipo sin nombre'
    
    const escudoEquipo = equipoInfo?.equipo?.escudo 
      || equipoInfo?.escudo 
      || standing.equipoTorneo?.equipo?.escudo
      || standing.equipoTorneo?.escudo
    
    return {
      ...standing,
      posicion: index + 1,
      nombreEquipo,
      escudoEquipo
    }
  })

  const getPositionColor = (position) => {
    if (position === 1) return 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/30'
    if (position === 2) return 'from-gray-400/20 to-gray-500/10 border-gray-400/30'
    if (position === 3) return 'from-orange-600/20 to-orange-700/10 border-orange-600/30'
    return 'from-white/5 to-white/10 border-white/10'
  }

  const getPositionIcon = (position) => {
    if (position === 1) return <Trophy className="w-5 h-5 text-yellow-400" />
    if (position === 2) return <Trophy className="w-5 h-5 text-gray-300" />
    if (position === 3) return <Trophy className="w-5 h-5 text-orange-400" />
    return <span className="w-5 h-5 flex items-center justify-center text-white/60 font-bold">{position}</span>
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

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
        <div className="flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
        <button
          onClick={loadStandings}
          className="mt-3 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm"
        >
          Reintentar
        </button>
      </div>
    )
  }

  if (standings.length === 0) {
    return (
      <div className="bg-white/5 rounded-xl p-6 text-center">
        <Target className="w-12 h-12 text-white/20 mx-auto mb-3" />
        <p className="text-white/60">No hay datos de tabla de posiciones</p>
        <p className="text-white/40 text-sm mt-1">Genere el fixture para inicializar las tablas</p>
      </div>
    )
  }

  return (
    <div className="bg-white/5 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-neon-green/20 to-neon-green/5 px-6 py-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-neon-green" />
            <h3 className="text-lg font-semibold text-white">
              Tabla de Posiciones - {grupoNombre || 'Grupo'}
            </h3>
            {usandoCalculadoLocal && (
              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full flex items-center gap-1">
                <Calculator className="w-3 h-3" />
                Calculado desde partidos
              </span>
            )}
          </div>
          <button
            onClick={loadStandings}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Actualizar"
          >
            <TrendingUp className="w-5 h-5 text-white/60" />
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <motion.table
          className="w-full"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <thead className="bg-white/5">
            <tr className="text-white/60 text-xs uppercase tracking-wider">
              <th className="px-4 py-3 text-left">Pos</th>
              <th className="px-4 py-3 text-left">Equipo</th>
              <th className="px-4 py-3 text-center">PJ</th>
              <th className="px-4 py-3 text-center">PG</th>
              <th className="px-4 py-3 text-center">PE</th>
              <th className="px-4 py-3 text-center">PP</th>
              <th className="px-4 py-3 text-center">GF</th>
              <th className="px-4 py-3 text-center">GC</th>
              <th className="px-4 py-3 text-center">DG</th>
              <th className="px-4 py-3 text-center">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {enrichedStandings.map((standing) => (
              <motion.tr
                key={standing.id}
                variants={rowVariants}
                className={`bg-gradient-to-r ${getPositionColor(standing.posicion)} hover:from-white/10 hover:to-white/5 transition-all`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10">
                    {getPositionIcon(standing.posicion)}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {standing.escudoEquipo ? (
                      <img 
                        src={standing.escudoEquipo} 
                        alt="" 
                        className="w-8 h-8 rounded-full object-cover bg-white/10"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                        <Shield className="w-4 h-4 text-white/40" />
                      </div>
                    )}
                    <span className="font-medium text-white">
                      {standing.nombreEquipo}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center text-white/80">{standing.pj || 0}</td>
                <td className="px-4 py-3 text-center text-green-400">{standing.pg || 0}</td>
                <td className="px-4 py-3 text-center text-yellow-400">{standing.pe || 0}</td>
                <td className="px-4 py-3 text-center text-red-400">{standing.pp || 0}</td>
                <td className="px-4 py-3 text-center text-white/80">{standing.gf || 0}</td>
                <td className="px-4 py-3 text-center text-white/80">{standing.gc || 0}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`${(standing.dg || 0) > 0 ? 'text-green-400' : (standing.dg || 0) < 0 ? 'text-red-400' : 'text-white/60'}`}>
                    {standing.dg > 0 ? `+${standing.dg}` : standing.dg || 0}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-neon-green/20 text-neon-green font-bold">
                    {standing.pts || 0}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </motion.table>
      </div>

      {/* Leyenda */}
      <div className="px-6 py-3 bg-white/5 border-t border-white/10 flex flex-wrap gap-4 text-xs text-white/50">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span>1° Clasifica</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-gray-400/30" />
          <span>2° Clasifica</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-400 font-bold">PG</span>
          <span>Partidos Ganados</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-yellow-400 font-bold">PE</span>
          <span>Partidos Empatados</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-neon-green font-bold">Pts</span>
          <span>Puntos</span>
        </div>
      </div>
    </div>
  )
}

export default GroupStandings
