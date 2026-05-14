import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Badge from '../ui/Badge'
import { 
  Users, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Settings, 
  AlertTriangle,
  Trophy,
  Calendar,
  Swords,
  X
} from 'lucide-react'
import { phaseService } from '../../services/phaseService'

/**
 * PhaseConfig - Componente Independiente de Configuración de Fases
 * 
 * Props:
 * - torneoId: ID del torneo
 * - faseActual: Objeto de la fase a configurar (null si es nueva)
 * - fasesExistentes: Array de todas las fases para calcular siguiente número
 * - onConfigurar: Callback llamado después de configuración exitosa
 * - onCancel: Callback para cerrar el modal
 */
const PhaseConfig = ({ torneoId, faseActual, fasesExistentes = [], onConfigurar, onCancel }) => {
  // Estados del formulario
  const [formData, setFormData] = useState({
    numeroFase: 1,
    tipoFase: 'GRUPOS',
    cantidadGrupos: 1,
    equiposPorGrupo: 4,
    equiposClasificadosPorGrupo: 2,
    incluyeMejoresTerceros: false,
    numeroMejoresTerceros: 0,
    formatoEncuentro: 'SOLO_IDA',
    metodoDesempatePlayoff: null,
    tipoEliminatoria: null,
    incluyePenales: true,
    incluyeTiempoExtra: true,
    fechaInicio: '',
    fechaFin: ''
  })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  
  // Estados para warning modal
  const [showWarningModal, setShowWarningModal] = useState(false)
  
  const [pendingChanges, setPendingChanges] = useState(null)
  const [originalGrupos, setOriginalGrupos] = useState(null)
  
  // Estados para equipos seleccionados
  const [selectedEquipos, setSelectedEquipos] = useState([])
  const [availableEquipos, setAvailableEquipos] = useState([])
  
  // Estado para información de fase anterior (restricción de fechas)
  const [faseAnteriorInfo, setFaseAnteriorInfo] = useState(null)

  // Determinar si es edición o creación
  const isEditing = !!faseActual?.id
  const canEditGrupos = !isEditing || faseActual?.estadoFase === 'CONFIGURACION'

  // Inicializar formulario con datos de la fase actual o calcular siguiente fase
  useEffect(() => {
    if (faseActual) {
      // MODO EDICIÓN: Usar datos de la fase existente
      console.log('[PhaseConfig] Modo EDICIÓN - Inicializando con fase:', faseActual)
      setFormData(prev => ({
        ...prev,
        numeroFase: faseActual.numeroFase || 1,
        tipoFase: faseActual.tipoFase || 'GRUPOS',
        cantidadGrupos: faseActual.cantidadGrupos || 1,
        equiposPorGrupo: faseActual.equiposPorGrupo || 4,
        equiposClasificadosPorGrupo: faseActual.equiposClasificadosPorGrupo || 2,
        incluyeMejoresTerceros: faseActual.incluyeMejoresTerceros || false,
        numeroMejoresTerceros: faseActual.numeroMejoresTerceros || 0,
        formatoEncuentro: faseActual.formatoEncuentro || 'SOLO_IDA',
        metodoDesempatePlayoff: faseActual.metodoDesempatePlayoff || null,
        tipoEliminatoria: faseActual.tipoEliminatoria || null,
        incluyePenales: faseActual.incluyePenales !== false,
        incluyeTiempoExtra: faseActual.incluyeTiempoExtra !== false
      }))
      
      // Guardar valor original de grupos para detectar cambios
      setOriginalGrupos(faseActual.cantidadGrupos || 1)
      
      // Si hay equipos en la fase, preseleccionarlos
      if (faseActual.equipos && faseActual.equipos.length > 0) {
        setSelectedEquipos(faseActual.equipos)
      }
    } else {
      // MODO CREACIÓN: Calcular siguiente número de fase
      const maxFase = fasesExistentes.length > 0 
        ? Math.max(...fasesExistentes.map(f => f.numeroFase || 0))
        : 0
      const siguienteFase = maxFase + 1
      
      console.log('[PhaseConfig] Modo CREACIÓN - Siguiente fase:', siguienteFase)
      
      // Cargar información de fase anterior para restricción de fechas
      if (siguienteFase > 1) {
        cargarFaseAnterior(siguienteFase - 1)
      }
      
      setFormData(prev => ({
        ...prev,
        numeroFase: siguienteFase
      }))
    }
    
    // Cargar equipos disponibles del torneo
    loadAvailableEquipos()
  }, [faseActual, fasesExistentes, torneoId])
  
  // Cargar información de fase anterior (para heredar fechas y equipos clasificados)
  const cargarFaseAnterior = async (numeroFaseAnterior) => {
    try {
      const faseAnterior = fasesExistentes.find(f => f.numeroFase === numeroFaseAnterior)
      if (!faseAnterior) return

      setFaseAnteriorInfo(faseAnterior)
      
      // Calcular fecha inicio mínima (fechaFin + 1 día)
      if (faseAnterior.fechaFin) {
        const fechaFinAnterior = new Date(faseAnterior.fechaFin)
        const fechaInicioMinima = new Date(fechaFinAnterior)
        fechaInicioMinima.setDate(fechaInicioMinima.getDate() + 1)
        
        // Formatear a YYYY-MM-DD para input date
        const fechaInicioStr = fechaInicioMinima.toISOString().split('T')[0]
        
        // Calcular fecha fin sugerida (2 semanas después)
        const fechaFinSugerida = new Date(fechaInicioMinima)
        fechaFinSugerida.setDate(fechaFinSugerida.getDate() + 14)
        const fechaFinStr = fechaFinSugerida.toISOString().split('T')[0]
        
        setFormData(prev => ({
          ...prev,
          fechaInicio: fechaInicioStr,
          fechaFin: fechaFinStr
        }))
        
        console.log('[PhaseConfig] Fase anterior encontrada. Fecha inicio mínima:', fechaInicioStr)
      }
      
      // Cargar equipos clasificados de la fase anterior
      await cargarEquiposClasificados(faseAnterior)
    } catch (err) {
      console.error('[PhaseConfig] Error cargando fase anterior:', err)
    }
  }

  // Cargar equipos clasificados de la fase anterior
  const cargarEquiposClasificados = async (faseAnterior) => {
    try {
      if (!faseAnterior?.id) return
      
      console.log('[PhaseConfig] Cargando equipos clasificados de fase anterior:', faseAnterior.id)
      
      // Obtener grupos de la fase anterior con sus standings
      const { standingsService } = await import('../../services/standingsService')
      
      // Obtener grupos de la fase anterior
      const gruposFaseAnterior = await phaseService.getGruposByFase(faseAnterior.id)
      
      if (!gruposFaseAnterior || gruposFaseAnterior.length === 0) {
        console.warn('[PhaseConfig] No hay grupos en la fase anterior')
        return
      }
      
      // Para cada grupo, obtener standings y clasificar equipos
      const equiposClasificados = []
      const equiposPorGrupo = faseAnterior.equiposClasificadosPorGrupo || 1
      
      for (const grupo of gruposFaseAnterior) {
        if (!grupo.id) continue
        
        // Obtener standings del grupo
        const standings = await standingsService.getByGrupo(grupo.id)
        
        if (!standings || standings.length === 0) {
          console.warn('[PhaseConfig] No hay standings para grupo:', grupo.id)
          continue
        }
        
        // Ordenar standings por posición (ya deberían venir ordenados del backend)
        const standingsOrdenados = [...standings].sort((a, b) => {
          // Si tienen posición, usarla
          if (a.posicion && b.posicion) return a.posicion - b.posicion
          // Si no, ordenar por puntos y diferencia de gol
          if ((b.puntos || b.pts || 0) !== (a.puntos || a.pts || 0)) {
            return (b.puntos || b.pts || 0) - (a.puntos || a.pts || 0)
          }
          const dgA = (a.diferenciaGoles || a.dg || 0)
          const dgB = (b.diferenciaGoles || b.dg || 0)
          if (dgB !== dgA) return dgB - dgA
          return (b.golesFavor || b.gf || 0) - (a.golesFavor || a.gf || 0)
        })
        
        // Tomar los primeros N equipos según configuración
        for (let i = 0; i < Math.min(equiposPorGrupo, standingsOrdenados.length); i++) {
          const standing = standingsOrdenados[i]
          if (standing.equipoTorneo) {
            equiposClasificados.push(standing.equipoTorneo)
          }
        }
      }
      
      console.log('[PhaseConfig] Equipos clasificados cargados:', equiposClasificados.length)
      setSelectedEquipos(equiposClasificados)
      
    } catch (err) {
      console.error('[PhaseConfig] Error cargando equipos clasificados:', err)
    }
  }

  // Cargar equipos disponibles del torneo
  const loadAvailableEquipos = async () => {
    try {
      // Usar tournamentService para obtener equipos inscritos
      const { tournamentService } = await import('../../services/tournamentService')
      const equipos = await tournamentService.getTeams(torneoId)
      setAvailableEquipos(equipos || [])
    } catch (err) {
      console.error('[PhaseConfig] Error cargando equipos:', err)
      setAvailableEquipos([])
    }
  }

  // Detectar cambio en cantidad de grupos y mostrar warning
  const handleCantidadGruposChange = (nuevoValor) => {
    const nuevoNumero = parseInt(nuevoValor) || 1
    
    if (isEditing && originalGrupos && nuevoNumero !== originalGrupos && faseActual?.estadoFase !== 'CONFIGURACION') {
      setPendingChanges({ cantidadGrupos: nuevoNumero })
      setShowWarningModal(true)
    } else {
      setFormData(prev => ({ ...prev, cantidadGrupos: nuevoNumero }))
    }
  }

  // Confirmar cambios después de warning
  const confirmarCambios = () => {
    if (pendingChanges) {
      setFormData(prev => ({ ...prev, ...pendingChanges }))
      setPendingChanges(null)
    }
    setShowWarningModal(false)
  }

  // Cancelar cambios
  const cancelarCambios = () => {
    setPendingChanges(null)
    setShowWarningModal(false)
  }

  // Manejar cambios en inputs
  const handleChange = (e) => {
    const { name, value, type } = e.target
    
    if (name === 'cantidadGrupos') {
      handleCantidadGruposChange(value)
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'number' ? parseInt(value) || 0 : value
      }))
    }
  }

  // Validar formulario
  const validarFormulario = () => {
    if (formData.cantidadGrupos < 1 || formData.cantidadGrupos > 15) {
      throw new Error('La cantidad de grupos debe estar entre 1 y 15')
    }

    if (formData.equiposPorGrupo < 2 || formData.equiposPorGrupo > 12) {
      throw new Error('Los equipos por grupo deben estar entre 2 y 12')
    }

    if (formData.equiposClasificadosPorGrupo < 1) {
      throw new Error('Debe haber al menos 1 equipo clasificado por grupo')
    }

    if (formData.equiposClasificadosPorGrupo >= formData.equiposPorGrupo) {
      throw new Error('Los equipos clasificados deben ser menos que los equipos por grupo')
    }

    if (!formData.fechaInicio) {
      throw new Error('La fecha de inicio es requerida')
    }

    if (!formData.fechaFin) {
      throw new Error('La fecha de fin es requerida')
    }

    if (new Date(formData.fechaFin) <= new Date(formData.fechaInicio)) {
      throw new Error('La fecha de fin debe ser posterior a la fecha de inicio')
    }

    // Validación específica para Fase 1
    if (formData.numeroFase === 1) {
      const equiposNecesarios = formData.cantidadGrupos * formData.equiposPorGrupo
      if (selectedEquipos.length < 2) {
        throw new Error('La Fase 1 requiere al menos 2 equipos')
      }

      if (selectedEquipos.length < equiposNecesarios) {
        throw new Error(`Se necesitan al menos ${equiposNecesarios} equipos (${formData.cantidadGrupos} grupos × ${formData.equiposPorGrupo} equipos). Seleccionados: ${selectedEquipos.length}`)
      }
    }

    // Validación específica para Fases > 1
    if (formData.numeroFase > 1) {
      if (selectedEquipos.length === 0) {
        throw new Error(`La Fase ${formData.numeroFase} requiere equipos clasificados de la fase anterior. Asegúrate de que la fase anterior esté finalizada y tenga standings calculados.`)
      }

      // Validar que equiposPorGrupo sea menor que equipos de fase anterior
      if (faseAnteriorInfo) {
        const equiposFaseAnterior = faseAnteriorInfo.cantidadGrupos * faseAnteriorInfo.equiposPorGrupo
        const equiposNuevaFase = formData.cantidadGrupos * formData.equiposPorGrupo
        
        if (equiposNuevaFase >= equiposFaseAnterior) {
          throw new Error(`La nueva fase debe tener menos equipos que la fase anterior. Fase anterior: ${equiposFaseAnterior} equipos. Nueva fase: ${equiposNuevaFase} equipos.`)
        }
      }
    }

    // Validación para eliminación directa
    if (formData.tipoFase === 'ELIMINACION_DIRECTA' && !formData.tipoEliminatoria) {
      throw new Error('Debe seleccionar un tipo de eliminatoria')
    }
  }

  // Calcular total de equipos que clasifican
  const calcularTotalClasificados = () => {
    if (formData.tipoFase === 'GRUPOS') {
      let total = formData.cantidadGrupos * formData.equiposClasificadosPorGrupo
      if (formData.incluyeMejoresTerceros) {
        total += formData.numeroMejoresTerceros
      }
      return total
    }
    // Para eliminación directa
    const equiposPorTipo = {
      'OCTAVOS_FINAL': 16,
      'CUARTOS_FINAL': 8,
      'SEMIFINAL': 4,
      'FINAL': 2
    }
    return equiposPorTipo[formData.tipoEliminatoria] || 0
  }

  // Calcular equipos necesarios
  const calcularEquiposNecesarios = () => {
    if (formData.tipoFase === 'GRUPOS') {
      return formData.cantidadGrupos * formData.equiposPorGrupo
    }
    const equiposPorTipo = {
      'OCTAVOS_FINAL': 16,
      'CUARTOS_FINAL': 8,
      'SEMIFINAL': 4,
      'FINAL': 2
    }
    return equiposPorTipo[formData.tipoEliminatoria] || 0
  }

  // Submit del formulario
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      validarFormulario()
      
      const configData = {
        torneoId,
        numeroFase: formData.numeroFase,
        tipoFase: formData.tipoFase,
        formatoEncuentro: formData.formatoEncuentro,
        metodoDesempatePlayoff: formData.metodoDesempatePlayoff,
        cantidadGrupos: formData.cantidadGrupos,
        equiposPorGrupo: formData.equiposPorGrupo,
        equiposClasificadosPorGrupo: formData.equiposClasificadosPorGrupo,
        incluyeMejoresTerceros: formData.incluyeMejoresTerceros,
        numeroMejoresTerceros: formData.numeroMejoresTerceros,
        tipoEliminatoria: formData.tipoEliminatoria,
        incluyePenales: formData.incluyePenales,
        incluyeTiempoExtra: formData.incluyeTiempoExtra,
        equipos: selectedEquipos.map(e => ({ id: e.id }))
      }
      
      console.log('[PhaseConfig] Enviando configuración:', configData)
      
      // El backend maneja crear/actualizar en el mismo endpoint
      const resultado = await phaseService.configurarFase(configData)
      console.log('[PhaseConfig] Fase configurada:', resultado)
      
      // ACTIVACIÓN AUTOMÁTICA SOLO PARA NUEVAS FASES
      // Si es nueva fase, activarla para generar grupos automáticamente
      // Si es edición, NO activar (permite reconfiguración sin afectar grupos existentes)
      if (!isEditing && resultado?.fase?.id) {
        console.log('[PhaseConfig] Activando nueva fase para generar grupos...')
        await phaseService.activarFase(resultado.fase.id)
        console.log('[PhaseConfig] Fase activada, esperando generación de grupos...')
        // Esperar 1.5 segundos para que el backend procese la creación de grupos
        await new Promise(resolve => setTimeout(resolve, 1500))

        const configDetalle = formData.tipoFase === 'GRUPOS'
          ? `${formData.cantidadGrupos} grupo(s) × ${formData.equiposPorGrupo} equipos, ${formData.equiposClasificadosPorGrupo} clasifican${formData.incluyeMejoresTerceros ? ` + ${formData.numeroMejoresTerceros} mejores terceros` : ''}`
          : `${formData.tipoEliminatoria?.replace('_', ' ')}, ${calcularEquiposNecesarios()} equipos`

        setSuccessMessage(`✅ Fase ${formData.numeroFase} configurada y activada. ${configDetalle}. Total clasifican: ${calcularTotalClasificados()} equipos.`)
      } else {
        // Mensaje detallado para edición
        const configDetalle = formData.tipoFase === 'GRUPOS'
          ? `${formData.cantidadGrupos} grupo(s) × ${formData.equiposPorGrupo} equipos, ${formData.equiposClasificadosPorGrupo} clasifican${formData.incluyeMejoresTerceros ? ` + ${formData.numeroMejoresTerceros} mejores terceros` : ''}`
          : `${formData.tipoEliminatoria?.replace('_', ' ')}, ${calcularEquiposNecesarios()} equipos`

        const cambiosDetalle = isEditing
          ? `✅ Fase ${formData.numeroFase} actualizada. Configuración: ${configDetalle}. Total clasifican: ${calcularTotalClasificados()} equipos.`
          : `✅ Fase ${formData.numeroFase} creada exitosamente.`
        setSuccessMessage(cambiosDetalle)
      }
      
      // Esperar más tiempo para que el usuario vea el mensaje de confirmación
      // Pasar el mensaje de éxito al componente padre (TorneoDetail)
      setTimeout(() => {
        onConfigurar(successMessage)
      }, 2500)
      
    } catch (err) {
      console.error('[PhaseConfig] Error:', err)
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Error al configurar la fase')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Modal isOpen={true} onClose={onCancel} title={isEditing ? 'Configurar Fase' : 'Nueva Fase'} size="lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mensajes */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center space-x-3"
                >
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <p className="text-sm text-red-400">{error}</p>
                </motion.div>
              )}
              
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-5 bg-gradient-to-r from-green-500/20 to-emerald-500/10 border-2 border-green-500/50 rounded-xl flex items-start space-x-4 shadow-lg shadow-green-500/10"
                >
                  <div className="p-2 bg-green-500/20 rounded-full flex-shrink-0">
                    <Check className="w-6 h-6 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-green-400 text-base mb-1">¡Cambios Guardados!</p>
                    <p className="text-sm text-green-300/90 leading-relaxed">{successMessage}</p>
                    {isEditing && (
                      <p className="text-xs text-green-400/70 mt-2 flex items-center">
                        <span className="inline-block w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                        Los cambios se han sincronizado con la configuración del torneo
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header de Configuración */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-neon-green/10 to-transparent border border-neon-green/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-neon-green/20 rounded-lg">
                  <Settings className="w-5 h-5 text-neon-green" />
                </div>
                <div>
                  <h3 className="font-bold text-white">Configuración del Mundo</h3>
                  <p className="text-xs text-white/60">
                    {isEditing 
                      ? `Editando Fase ${formData.numeroFase} - Estado: ${faseActual?.estadoFase}` 
                      : `Creando Fase ${formData.numeroFase}`
                    }
                  </p>
                </div>
              </div>
              {isEditing && (
                <Badge variant={faseActual?.estadoFase === 'CONFIGURACION' ? 'warning' : 'success'}>
                  {faseActual?.estadoFase}
                </Badge>
              )}
            </div>

            {/* Campos Principales */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2 flex items-center">
                  <Trophy className="w-4 h-4 mr-2 text-neon-green" />
                  Número de Fase
                </label>
                <Input
                  type="number"
                  name="numeroFase"
                  value={formData.numeroFase}
                  min="1"
                  required
                  disabled={true}
                  className="bg-white/10 border-white/20 opacity-75 cursor-not-allowed"
                />
                <p className="text-xs text-white/60 mt-1">
                  Calculado automáticamente
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2 flex items-center">
                  <Swords className="w-4 h-4 mr-2 text-neon-green" />
                  Tipo de Fase
                </label>
                <select
                  name="tipoFase"
                  value={formData.tipoFase}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-green"
                >
                  <option value="GRUPOS">Fase de Grupos</option>
                  <option value="ELIMINACION_DIRECTA">Eliminación Directa</option>
                </select>
              </div>
            </div>

            {/* Configuración de Grupos */}
            {formData.tipoFase === 'GRUPOS' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg space-y-4"
              >
                <h4 className="text-sm font-medium text-white flex items-center">
                  <Users className="w-4 h-4 mr-2 text-neon-green" />
                  Configuración de Grupos
                </h4>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Cantidad de Grupos (1-15)
                    </label>
                    <select
                      name="cantidadGrupos"
                      value={formData.cantidadGrupos}
                      onChange={handleChange}
                      disabled={!canEditGrupos}
                      className={`w-full px-3 py-2 rounded-lg text-white focus:outline-none focus:border-neon-green ${
                        !canEditGrupos ? 'bg-white/10 opacity-75 cursor-not-allowed' : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(n => (
                        <option key={n} value={n} className="bg-cyber-dark">
                          {n} {n === 1 ? 'grupo' : 'grupos'}
                        </option>
                      ))}
                    </select>
                    {!canEditGrupos && (
                      <p className="text-xs text-yellow-400 mt-1">
                        ⚠️ No se puede modificar - La fase ya está activa
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Equipos por Grupo (2-12)
                    </label>
                    <select
                      name="equiposPorGrupo"
                      value={formData.equiposPorGrupo}
                      onChange={handleChange}
                      disabled={!canEditGrupos}
                      className={`w-full px-3 py-2 rounded-lg text-white focus:outline-none focus:border-neon-green ${
                        !canEditGrupos ? 'bg-white/10 opacity-75 cursor-not-allowed' : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      {[2,3,4,5,6,7,8,9,10,11,12].map(n => (
                        <option key={n} value={n} className="bg-cyber-dark">
                          {n} equipos
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Clasificados por Grupo
                    </label>
                    <select
                      name="equiposClasificadosPorGrupo"
                      value={formData.equiposClasificadosPorGrupo}
                      onChange={handleChange}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-green"
                    >
                      {[1,2,3,4].map(n => (
                        <option key={n} value={n} className="bg-cyber-dark">
                          {n} {n === 1 ? 'equipo' : 'equipos'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Mejores Terceros */}
                <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="incluyeMejoresTerceros"
                      checked={formData.incluyeMejoresTerceros}
                      onChange={(e) => setFormData(prev => ({ ...prev, incluyeMejoresTerceros: e.target.checked }))}
                      className="w-5 h-5 rounded border-white/20 bg-white/5 text-neon-green focus:ring-neon-green"
                    />
                    <div>
                      <p className="font-medium text-white">Incluir Mejores Terceros</p>
                      <p className="text-sm text-white/60">
                        Los mejores terceros lugares también clasifican
                      </p>
                    </div>
                  </label>

                  {formData.incluyeMejoresTerceros && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 pl-8"
                    >
                      <label className="block text-sm font-medium text-white/80 mb-2">
                        Cantidad de mejores terceros:
                      </label>
                      <select
                        name="numeroMejoresTerceros"
                        value={formData.numeroMejoresTerceros}
                        onChange={handleChange}
                        className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-green"
                      >
                        {[1,2,3,4,5,6].map(n => (
                          <option key={n} value={n} className="bg-cyber-dark">
                            {n} {n === 1 ? 'equipo' : 'equipos'}
                          </option>
                        ))}
                      </select>
                    </motion.div>
                  )}
                </div>

                {/* Preview de Total Equipos y Clasificados */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-neon-blue/5 border border-neon-blue/20 rounded-lg">
                    <p className="text-sm text-white/80">
                      Total de equipos en fase: {' '}
                      <span className="font-bold text-neon-blue">
                        {calcularEquiposNecesarios()}
                      </span>
                    </p>
                  </div>
                  <div className="p-3 bg-neon-green/5 border border-neon-green/20 rounded-lg">
                    <p className="text-sm text-white/80">
                      Clasifican a siguiente ronda: {' '}
                      <span className="font-bold text-neon-green">
                        {calcularTotalClasificados()}
                      </span>
                      {' '}equipos
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Configuración de Eliminación Directa */}
            {formData.tipoFase === 'ELIMINACION_DIRECTA' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg space-y-4"
              >
                <h4 className="text-sm font-medium text-white flex items-center">
                  <Trophy className="w-4 h-4 mr-2 text-neon-green" />
                  Configuración de Eliminatoria
                </h4>

                <div>
                  <label className="block text-sm font-medium text-white mb-3">
                    Tipo de Eliminatoria
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { id: 'OCTAVOS_FINAL', label: 'Octavos de Final', equipos: 16 },
                      { id: 'CUARTOS_FINAL', label: 'Cuartos de Final', equipos: 8 },
                      { id: 'SEMIFINAL', label: 'Semifinal', equipos: 4 },
                      { id: 'FINAL', label: 'Final', equipos: 2 },
                    ].map((tipo) => (
                      <button
                        key={tipo.id}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, tipoEliminatoria: tipo.id }))}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          formData.tipoEliminatoria === tipo.id
                            ? 'border-neon-green bg-neon-green/10'
                            : 'border-white/10 hover:border-neon-green/50 bg-white/5'
                        }`}
                      >
                        <Trophy className={`w-6 h-6 mx-auto mb-2 ${
                          formData.tipoEliminatoria === tipo.id ? 'text-neon-green' : 'text-white/40'
                        }`} />
                        <p className={`font-medium text-sm ${
                          formData.tipoEliminatoria === tipo.id ? 'text-white' : 'text-white/60'
                        }`}>
                          {tipo.label}
                        </p>
                        <p className="text-xs text-white/40 mt-1">{tipo.equipos} equipos</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Opciones de desempate */}
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-all">
                    <input
                      type="checkbox"
                      name="incluyePenales"
                      checked={formData.incluyePenales}
                      onChange={(e) => setFormData(prev => ({ ...prev, incluyePenales: e.target.checked }))}
                      className="w-5 h-5 rounded border-white/20 bg-white/5 text-neon-green focus:ring-neon-green"
                    />
                    <div>
                      <p className="font-medium text-white">Incluir Penales</p>
                      <p className="text-sm text-white/60">Si hay empate tras 90 min</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-all">
                    <input
                      type="checkbox"
                      name="incluyeTiempoExtra"
                      checked={formData.incluyeTiempoExtra}
                      onChange={(e) => setFormData(prev => ({ ...prev, incluyeTiempoExtra: e.target.checked }))}
                      className="w-5 h-5 rounded border-white/20 bg-white/5 text-neon-green focus:ring-neon-green"
                    />
                    <div>
                      <p className="font-medium text-white">Tiempo Extra</p>
                      <p className="text-sm text-white/60">30 minutos adicionales</p>
                    </div>
                  </label>
                </div>

                {/* Preview de equipos necesarios */}
                {formData.tipoEliminatoria && (
                  <div className="p-3 bg-neon-blue/5 border border-neon-blue/20 rounded-lg">
                    <p className="text-sm text-white/80">
                      Equipos necesarios para esta fase: {' '}
                      <span className="font-bold text-neon-blue">
                        {calcularEquiposNecesarios()}
                      </span>
                      {' '}equipos
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Configuración de Encuentros */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-lg space-y-4">
              <h4 className="text-sm font-medium text-white flex items-center">
                <Calendar className="w-4 h-4 mr-2 text-neon-green" />
                Fechas de la Fase
              </h4>
              
              {/* Mensaje de restricción de fechas (solo para Fase N > 1) */}
              {faseAnteriorInfo && (
                <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-sm text-blue-400 flex items-start">
                    <AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5" />
                    <span>
                      Esta fase debe comenzar después de que la Fase {faseAnteriorInfo.numeroFase} termine.
                      <br />
                      <strong>Fecha mínima:</strong> {new Date(faseAnteriorInfo.fechaFin).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-neon-green" />
                    Fecha de Inicio
                  </label>
                  <Input
                    type="date"
                    name="fechaInicio"
                    value={formData.fechaInicio}
                    onChange={handleChange}
                    min={faseAnteriorInfo?.fechaFin 
                      ? new Date(new Date(faseAnteriorInfo.fechaFin).getTime() + 86400000).toISOString().split('T')[0]
                      : undefined
                    }
                    required
                    className="bg-white/5 border-white/10"
                  />
                  {faseAnteriorInfo && (
                    <p className="text-xs text-blue-400/70 mt-1">
                      Mínimo: día siguiente a Fase {faseAnteriorInfo.numeroFase}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-neon-green" />
                    Fecha de Fin
                  </label>
                  <Input
                    type="date"
                    name="fechaFin"
                    value={formData.fechaFin}
                    onChange={handleChange}
                    min={formData.fechaInicio}
                    required
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>
              
              {/* Validación visual de rango de fechas */}
              {formData.fechaInicio && formData.fechaFin && (
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span>Duración: {Math.ceil((new Date(formData.fechaFin) - new Date(formData.fechaInicio)) / (1000 * 60 * 60 * 24))} días</span>
                  <span>
                    {new Date(formData.fechaInicio).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} - {new Date(formData.fechaFin).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Formato de Encuentros
              </label>
              <select
                name="formatoEncuentro"
                value={formData.formatoEncuentro}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-neon-green"
              >
                <option value="SOLO_IDA">Solo Ida</option>
                <option value="IDA_Y_VUELTA">Ida y Vuelta</option>
              </select>
            </div>

            {/* Selección de Equipos - Fase 1: selección manual */}
            {formData.numeroFase === 1 && availableEquipos.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-white flex items-center">
                    <Users className="w-4 h-4 mr-2 text-neon-green" />
                    Seleccionar Equipos
                  </h4>
                  <Badge
                    variant={selectedEquipos.length >= calcularEquiposNecesarios() ? 'success' : 'warning'}
                  >
                    {selectedEquipos.length} / {calcularEquiposNecesarios()} necesarios
                  </Badge>
                </div>

                {/* Info de equipos necesarios */}
                <div className="p-3 bg-neon-blue/5 border border-neon-blue/20 rounded-lg">
                  <p className="text-sm text-white/80">
                    {formData.tipoFase === 'GRUPOS' ? (
                      <>
                        Se necesitan <strong className="text-neon-blue">{calcularEquiposNecesarios()}</strong> equipos
                        ({formData.cantidadGrupos} grupos × {formData.equiposPorGrupo} equipos)
                      </>
                    ) : (
                      <>
                        Se necesitan <strong className="text-neon-blue">{calcularEquiposNecesarios()}</strong> equipos
                        para {formData.tipoEliminatoria?.replace('_', ' ') || 'la eliminatoria'}
                      </>
                    )}
                  </p>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-2">
                  {availableEquipos.map((equipo) => {
                    const isSelected = selectedEquipos.find(e => e.id === equipo.id)
                    return (
                      <button
                        key={equipo.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setSelectedEquipos(prev => prev.filter(e => e.id !== equipo.id))
                          } else {
                            setSelectedEquipos(prev => [...prev, equipo])
                          }
                        }}
                        className={`w-full px-3 py-2 flex items-center justify-between rounded transition-colors ${
                          isSelected
                            ? 'bg-neon-green/20 border border-neon-green/50'
                            : 'bg-white/5 hover:bg-white/10 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          {equipo.logoUrl && (
                            <img
                              src={equipo.logoUrl}
                              alt={equipo.nombre}
                              className="w-6 h-6 rounded-full object-cover bg-white/10"
                            />
                          )}
                          <span className={`text-sm ${isSelected ? 'text-white font-medium' : 'text-white/80'}`}>
                            {equipo.nombre}
                          </span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-neon-green" />}
                      </button>
                    )
                  })}
                </div>

                {selectedEquipos.length < calcularEquiposNecesarios() && (
                  <p className="text-xs text-yellow-400">
                    ⚠️ Selecciona al menos {calcularEquiposNecesarios()} equipos para crear la fase
                  </p>
                )}
              </motion.div>
            )}

            {/* Equipos Clasificados - Fases > 1: automático desde fase anterior */}
            {formData.numeroFase > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-gradient-to-r from-blue-500/10 to-neon-green/5 border border-blue-500/30 rounded-lg space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-white flex items-center">
                    <Trophy className="w-4 h-4 mr-2 text-yellow-400" />
                    Equipos Clasificados de Fase Anterior
                  </h4>
                  <Badge
                    variant={selectedEquipos.length > 0 ? 'success' : 'warning'}
                  >
                    {selectedEquipos.length} equipos
                  </Badge>
                </div>

                {selectedEquipos.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs text-white/60">
                      Estos equipos clasificaron de la Fase {formData.numeroFase - 1}:
                    </p>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {selectedEquipos.map((equipo, index) => (
                        <div
                          key={equipo.id}
                          className="w-full px-3 py-2 flex items-center space-x-2 bg-white/5 rounded"
                        >
                          <span className="w-5 h-5 flex items-center justify-center bg-yellow-500/20 text-yellow-400 text-xs font-bold rounded">
                            {index + 1}
                          </span>
                          {equipo.equipo?.escudo && (
                            <img
                              src={equipo.equipo.escudo}
                              alt=""
                              className="w-6 h-6 rounded-full object-cover bg-white/10"
                            />
                          )}
                          <span className="text-sm text-white font-medium">
                            {equipo.equipo?.nombre || equipo.nombre || 'Equipo'}
                          </span>
                          <Check className="w-4 h-4 text-neon-green ml-auto" />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-neon-green">
                      ✅ Los equipos se clasificaron automáticamente según las posiciones en la tabla
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <p className="text-sm text-yellow-400">
                      ⚠️ No se encontraron equipos clasificados. Asegúrate de que:
                    </p>
                    <ul className="text-xs text-white/60 list-disc list-inside mt-2 space-y-1">
                      <li>La Fase {formData.numeroFase - 1} está finalizada</li>
                      <li>Todos los partidos de la fase anterior tienen resultados</li>
                      <li>Las tablas de posiciones están calculadas</li>
                    </ul>
                  </div>
                )}
              </motion.div>
            )}

            {/* Botones */}
            <div className="flex space-x-3 pt-4 border-t border-white/10">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                disabled={loading || 
                  (formData.numeroFase === 1 && selectedEquipos.length < calcularEquiposNecesarios()) ||
                  (formData.numeroFase > 1 && selectedEquipos.length === 0)
                }
                className="flex-1"
              >
                {isEditing ? 'Actualizar Fase' : (formData.numeroFase > 1 ? 'Activar Siguiente Fase' : 'Crear Fase')}
              </Button>
            </div>
          </form>
        </motion.div>
      </Modal>

      {/* Modal de Advertencia para cambio de grupos */}
      <Modal
        isOpen={showWarningModal}
        onClose={cancelarCambios}
        title="⚠️ Cambio en Cantidad de Grupos"
        size="md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4"
        >
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-400 mb-2">Advertencia de Integridad</h4>
                <p className="text-sm text-white/80">
                  Estás cambiando la cantidad de grupos de{' '}
                  <strong className="text-white">{originalGrupos}</strong> a{' '}
                  <strong className="text-white">{pendingChanges?.cantidadGrupos}</strong>.
                </p>
                <p className="text-sm text-white/60 mt-2">
                  Esto puede afectar:
                </p>
                <ul className="text-sm text-white/60 list-disc list-inside mt-1 space-y-1">
                  <li>Calendarios de partidos existentes</li>
                  <li>Asignaciones de equipos a grupos</li>
                  <li>Tablas de posiciones</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={cancelarCambios}
              className="flex-1"
            >
              Mantener {originalGrupos} Grupos
            </Button>
            <Button
              variant="danger"
              onClick={confirmarCambios}
              className="flex-1"
            >
              Cambiar a {pendingChanges?.cantidadGrupos} Grupos
            </Button>
          </div>
        </motion.div>
      </Modal>
    </>
  )
}

export default PhaseConfig
