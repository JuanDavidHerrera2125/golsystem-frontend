import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, 
  Pause, 
  Square, 
  Timer,
  Activity,
  AlertCircle,
  Check,
  Trophy,
  Users,
  History,
  Flag,
  Settings
} from 'lucide-react'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'
import Cronometro from './Cronometro'
import EventoTimeline from './EventoTimeline'
import JugadorSelector from './JugadorSelector'

/**
 * MatchCenter - Consola de Árbitro en Tiempo Real
 * 
 * Layout: Pantalla dividida 50/50
 * - Izquierda: Equipo Local (controles, jugadores, eventos)
 * - Centro: Cronómetro principal
 * - Derecha: Equipo Visitante (controles, jugadores, eventos)
 * - Inferior: Timeline de eventos del partido
 * 
 * Estados del Partido:
 * - SIN_INICIAR: Esperando inicio
 * - EN_JUEGO: Cronómetro corriendo
 * - PAUSADO: Pausa por lesión/evento
 * - ENTRETIEMPO: Medio tiempo
 * - TIEMPO_EXTRA: Prórroga
 * - FINALIZADO: Partido terminado
 */

const ESTADOS_PARTIDO = {
  SIN_INICIAR: 'SIN_INICIAR',
  EN_JUEGO: 'EN_JUEGO',
  PAUSADO: 'PAUSADO',
  ENTRETIEMPO: 'ENTRETIEMPO',
  TIEMPO_EXTRA: 'TIEMPO_EXTRA',
  FINALIZADO: 'FINALIZADO'
}

const TIPOS_EVENTO = {
  GOL: 'GOL',
  TARJETA_AMARILLA: 'TARJETA_AMARILLA',
  TARJETA_ROJA: 'TARJETA_ROJA',
  SUSTITUCION: 'SUSTITUCION',
  LESION: 'LESION',
  INICIO: 'INICIO',
  ENTRETIEMPO: 'ENTRETIEMPO',
  FIN: 'FIN'
}

const MatchCenter = ({ partido, onClose, onPartidoUpdated }) => {
  // Log para ver datos recibidos
  console.log('[MatchCenter] Partido recibido:', partido)
  console.log('[MatchCenter] Equipo Local:', partido?.equipoLocalNombre, 'ID:', partido?.equipoLocalId)
  console.log('[MatchCenter] Equipo Visitante:', partido?.equipoVisitanteNombre, 'ID:', partido?.equipoVisitanteId)
  
  // Detectar cambios en el partido
  useEffect(() => {
    console.log('[MatchCenter] Cambió el partido:', {
      id: partido?.id,
      local: partido?.equipoLocalNombre,
      visitante: partido?.equipoVisitanteNombre
    })
  }, [partido])
  
  // Estados del partido
  const [estadoPartido, setEstadoPartido] = useState(partido?.estado || ESTADOS_PARTIDO.SIN_INICIAR)
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState(0) // en segundos
  const [marcador, setMarcador] = useState({ local: 0, visitante: 0 })
  const [eventos, setEventos] = useState([])
  const [loading, setLoading] = useState(false)
  
  // REFS para cronómetro estable - NO causan re-renders
  const tiempoRef = useRef(0)
  const estadoRef = useRef(partido?.estado || ESTADOS_PARTIDO.SIN_INICIAR)
  const intervalRef = useRef(null)
  
  // Sincronizar refs con estado
  useEffect(() => {
    tiempoRef.current = tiempoTranscurrido
  }, [tiempoTranscurrido])
  
  useEffect(() => {
    estadoRef.current = estadoPartido
  }, [estadoPartido])
  
  // Banderas del backend para control de botones
  const [banderas, setBanderas] = useState({
    puedeIniciar: false,
    puedePausar: false,
    puedeReanudar: false
  })
  
  // Modales
  const [showSelectorJugadores, setShowSelectorJugadores] = useState(false)
  const [selectorConfig, setSelectorConfig] = useState({
    equipoId: null,
    tipoEvento: null,
    titulo: '',
    color: ''
  })
  
  // Menú de configuración
  const [showConfigMenu, setShowConfigMenu] = useState(false)
  
  // Datos de equipos
  const [jugadoresLocal, setJugadoresLocal] = useState([])
  const [jugadoresVisitante, setJugadoresVisitante] = useState([])
  
  // Sistema de Sanciones - Suspensiones por tarjetas rojas
  const [suspensiones, setSuspensiones] = useState([]) // { jugadorId, partidosRestantes, fechaSancion, motivo }
  const [showSancionModal, setShowSancionModal] = useState(false)
  const [sancionConfig, setSancionConfig] = useState({
    jugador: null,
    equipoId: null,
    partidos: 1, // Default: 1 partido de suspensión
    motivo: ''
  })
  
  // Cargar estado persistido del localStorage al montar
  useEffect(() => {
    const cargarEstadoPersistido = () => {
      const partidoId = partido?.id
      if (!partidoId) return
      
      const estadoGuardado = localStorage.getItem(`matchCenter_${partidoId}`)
      if (estadoGuardado) {
        try {
          const { estado, tiempo, timestamp } = JSON.parse(estadoGuardado)
          // Proteccion: si el tiempo guardado es mayor a 200 minutos (12000 seg), probablemente esta corrupto
          if (tiempo > 12000) {
            console.warn('[MatchCenter] Tiempo guardado es muy alto, reiniciando:', tiempo)
            localStorage.removeItem(`matchCenter_${partidoId}`)
            return
          }
          if (estado === ESTADOS_PARTIDO.EN_JUEGO || estado === ESTADOS_PARTIDO.PAUSADO) {
            // SOLO restaurar el tiempo guardado, NO sumar tiempo transcurrido
            // El cronometro debe ser exacto, no acumulativo
            setEstadoPartido(estado)
            setTiempoTranscurrido(tiempo)
            tiempoRef.current = tiempo // Sincronizar la ref también
            console.log('[MatchCenter] Estado restaurado - tiempo:', tiempo, 'estado:', estado)
          }
        } catch (e) {
          console.error('Error al cargar estado persistido:', e)
        }
      }
    }
    
    cargarEstadoPersistido()
    
    // Cargar suspensiones persistidas
    const cargarSuspensiones = () => {
      const sancionesGuardadas = localStorage.getItem(`suspensiones_${partido?.id}`)
      if (sancionesGuardadas) {
        try {
          const suspensiones = JSON.parse(sancionesGuardadas)
          setSuspensiones(suspensiones || [])
          console.log('[MatchCenter] Suspensiones cargadas:', suspensiones.length)
        } catch (e) {
          console.error('[MatchCenter] Error cargando suspensiones:', e)
        }
      }
    }
    cargarSuspensiones()
    
    cargarDatosIniciales()
    
    // NO sincronizamos automáticamente - el cronometro local es la fuente de verdad
    // Solo sincronizamos al iniciar/pausar/reanudar manualmente
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [partido?.id])
  
  // Cargar jugadores cuando cambian los equipos del partido
  useEffect(() => {
    if (!partido?.equipoLocalId || !partido?.equipoVisitanteId) {
      console.log('[MatchCenter] No hay IDs de equipos para cargar jugadores')
      return
    }
    
    console.log('[MatchCenter] Cargando jugadores para equipos:', partido.equipoLocalId, partido.equipoVisitanteId)
    
    const cargarJugadores = async () => {
      try {
        const { playerService } = await import('../../services/playerService')
        
        console.log('[MatchCenter] Cargando jugadores del equipo local:', partido.equipoLocalId)
        const jugadoresLoc = await playerService.getByEquipo(partido.equipoLocalId)
        console.log('[MatchCenter] Jugadores local recibidos:', jugadoresLoc?.length || 0, jugadoresLoc)
        setJugadoresLocal(jugadoresLoc || [])
        
        console.log('[MatchCenter] Cargando jugadores del equipo visitante:', partido.equipoVisitanteId)
        const jugadoresVis = await playerService.getByEquipo(partido.equipoVisitanteId)
        console.log('[MatchCenter] Jugadores visitante recibidos:', jugadoresVis?.length || 0, jugadoresVis)
        setJugadoresVisitante(jugadoresVis || [])
      } catch (error) {
        console.error('[MatchCenter] Error cargando jugadores:', error)
      }
    }
    
    cargarJugadores()
  }, [partido?.equipoLocalId, partido?.equipoVisitanteId])
  
  // Guardar estado en localStorage cuando cambie
  useEffect(() => {
    const partidoId = partido?.id
    if (!partidoId) return
    
    const estadoAGuardar = {
      estado: estadoPartido,
      tiempo: tiempoTranscurrido,
      timestamp: Date.now()
    }
    localStorage.setItem(`matchCenter_${partidoId}`, JSON.stringify(estadoAGuardar))
  }, [estadoPartido, tiempoTranscurrido, partido?.id])
  
  // CRONOMETRO DEFINITIVO - Funciona como un reloj real
  // Usa refs para mantener estado entre renders sin causar re-renders
  const tickRef = useRef(null) // Guarda el timestamp del último tick
  
  useEffect(() => {
    // Limpiar intervalo anterior
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    
    // Solo iniciar si está en juego
    if (estadoPartido !== ESTADOS_PARTIDO.EN_JUEGO) {
      return
    }
    
    console.log('[MatchCenter] Iniciando cronometro - tiempo actual:', tiempoRef.current)
    tickRef.current = Date.now() // Marcar cuando inició este intervalo
    
    // Intervalo de 1 segundo exacto
    intervalRef.current = setInterval(() => {
      tiempoRef.current += 1
      setTiempoTranscurrido(tiempoRef.current)
    }, 1000)
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
        console.log('[MatchCenter] Cronometro pausado en:', tiempoRef.current)
      }
    }
  }, [estadoPartido])
  
  const cargarDatosIniciales = async () => {
    try {
      console.log('[MatchCenter] Cargando datos para partido:', partido?.id)
      console.log('[MatchCenter] Equipo Local ID:', partido?.equipoLocalId)
      console.log('[MatchCenter] Equipo Visitante ID:', partido?.equipoVisitanteId)
      
      // Verificar si ya tenemos estado local (desde localStorage)
      const estadoGuardado = localStorage.getItem(`matchCenter_${partido?.id}`)
      const yaTieneEstadoLocal = !!estadoGuardado
      
      // Cargar estado del cronómetro desde el backend
      const { partidoService } = await import('../../services/partidoService')
      console.log('[MatchCenter] Obteniendo estado del cronómetro...')
      const estadoCronometro = await partidoService.getEstadoCronometro(partido.id)
      console.log('[MatchCenter] Estado del cronómetro recibido:', estadoCronometro)
      
      // Solo actualizar desde backend si NO tenemos estado local
      // El estado local (localStorage) tiene prioridad sobre el backend
      if (estadoCronometro && !yaTieneEstadoLocal) {
        const estadoBackend = estadoCronometro.estado
        setEstadoPartido(estadoBackend)
        
        const tiempoBackend = estadoCronometro.tiempoTranscurrido || 0
        if (tiempoBackend < 7200) {
          setTiempoTranscurrido(tiempoBackend)
          tiempoRef.current = tiempoBackend
        }
        
        console.log('[MatchCenter] Estado cargado desde backend:', estadoBackend, tiempoBackend)
      } else if (yaTieneEstadoLocal) {
        console.log('[MatchCenter] Usando estado local (localStorage), ignorando backend')
      }
      
      // Siempre actualizar banderas desde backend
      if (estadoCronometro) {
        setBanderas({
          puedeIniciar: estadoCronometro.puedeIniciar || false,
          puedePausar: estadoCronometro.puedePausar || false,
          puedeReanudar: estadoCronometro.puedeReanudar || false
        })
      }
      
      // Cargar jugadores de ambos equipos
      const { playerService } = await import('../../services/playerService')
      
      console.log('[MatchCenter] Cargando jugadores del equipo local...')
      const jugadoresLoc = await playerService.getByEquipo(partido.equipoLocalId)
      console.log('[MatchCenter] Jugadores local recibidos:', jugadoresLoc?.length || 0, jugadoresLoc)
      
      console.log('[MatchCenter] Cargando jugadores del equipo visitante...')
      const jugadoresVis = await playerService.getByEquipo(partido.equipoVisitanteId)
      console.log('[MatchCenter] Jugadores visitante recibidos:', jugadoresVis?.length || 0, jugadoresVis)
      
      setJugadoresLocal(Array.isArray(jugadoresLoc) ? jugadoresLoc : [])
      setJugadoresVisitante(Array.isArray(jugadoresVis) ? jugadoresVis : [])
      
      // Cargar eventos existentes
      await cargarEventos()
      
      // Sincronizar marcador
      calcularMarcadorFromEventos()
    } catch (error) {
      console.error('[MatchCenter] Error cargando datos:', error)
      console.error('[MatchCenter] Detalle del error:', error.response?.data || error.message)
    }
  }
  
  const cargarEventos = async () => {
    try {
      const { partidoService } = await import('../../services/partidoService')
      const eventosData = await partidoService.getEventos(partido.id)
      setEventos(eventosData || [])
    } catch (error) {
      console.error('[MatchCenter] Error cargando eventos:', error)
    }
  }
  
  const sincronizarConServidor = async () => {
    try {
      const { partidoService } = await import('../../services/partidoService')
      const estado = await partidoService.getEstadoCronometro(partido.id)
      
      console.log('[MatchCenter] Sincronizando con servidor:', estado)
      
      // Actualizar estado
      setEstadoPartido(estado.estado)
      
      // NO sobrescribir tiempo local si el partido está EN_JUEGO
      // El cronómetro local es la fuente de verdad cuando el partido está activo
      const tiempoBackend = estado.tiempoTranscurrido || 0
      if (estado.estado === 'EN_JUEGO') {
        console.log('[MatchCenter] Sync: Partido en juego - manteniendo tiempo local')
      } else if (tiempoBackend < 7200) {
        setTiempoTranscurrido(tiempoBackend)
      } else {
        console.error('[MatchCenter] Sync: Backend envio tiempo invalido:', tiempoBackend)
      }
      
      // Actualizar banderas de control
      setBanderas({
        puedeIniciar: estado.puedeIniciar || false,
        puedePausar: estado.puedePausar || false,
        puedeReanudar: estado.puedeReanudar || false
      })
    } catch (error) {
      console.error('[MatchCenter] Error sincronizando:', error)
    }
  }
  
  const calcularMarcadorFromEventos = () => {
    const golesLocal = eventos.filter(
      e => e.tipo === TIPOS_EVENTO.GOL && e.equipoId === partido.equipoLocalId
    ).length
    
    const golesVisitante = eventos.filter(
      e => e.tipo === TIPOS_EVENTO.GOL && e.equipoId === partido.equipoVisitanteId
    ).length
    
    setMarcador({ local: golesLocal, visitante: golesVisitante })
  }
  
  // Funcion de limpieza de emergencia
  const limpiarCronometro = () => {
    const partidoId = partido?.id
    if (partidoId) {
      localStorage.removeItem(`matchCenter_${partidoId}`)
    }
    setTiempoTranscurrido(0)
    setEstadoPartido(ESTADOS_PARTIDO.SIN_INICIAR)
    console.log('[MatchCenter] Cronometro limpiado manualmente')
  }
  
  // Acciones del partido
  const iniciarPartido = async () => {
    setLoading(true)
    try {
      const { partidoService } = await import('../../services/partidoService')
      await partidoService.iniciar(partido.id)
      
      setEstadoPartido(ESTADOS_PARTIDO.EN_JUEGO)
      registrarEvento(TIPOS_EVENTO.INICIO, null, null, 'Partido iniciado')
      // NO sincronizamos - el cronometro local es la fuente de verdad
    } catch (error) {
      console.error('[MatchCenter] Error iniciando partido:', error)
      alert('Error al iniciar el partido')
    } finally {
      setLoading(false)
    }
  }
  
  const pausarPartido = async () => {
    setLoading(true)
    try {
      const { partidoService } = await import('../../services/partidoService')
      await partidoService.pausar(partido.id, tiempoRef.current)
      
      setEstadoPartido(ESTADOS_PARTIDO.PAUSADO)
      // NO sincronizamos - el cronometro local es la fuente de verdad
    } catch (error) {
      console.error('[MatchCenter] Error pausando partido:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const reanudarPartido = async () => {
    setLoading(true)
    try {
      const { partidoService } = await import('../../services/partidoService')
      await partidoService.reanudar(partido.id)
      
      setEstadoPartido(ESTADOS_PARTIDO.EN_JUEGO)
      // NO sincronizamos - el cronometro local es la fuente de verdad
    } catch (error) {
      console.error('[MatchCenter] Error reanudando partido:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const entretiempo = async () => {
    setLoading(true)
    try {
      const { partidoService } = await import('../../services/partidoService')
      await partidoService.entretiempo(partido.id, tiempoRef.current)
      
      setEstadoPartido(ESTADOS_PARTIDO.ENTRETIEMPO)
      registrarEvento(TIPOS_EVENTO.ENTRETIEMPO, null, null, 'Fin del primer tiempo')
      // NO sincronizamos - el cronometro local es la fuente de verdad
    } catch (error) {
      console.error('[MatchCenter] Error en entretiempo:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const finalizarPartido = async () => {
    if (!confirm('¿Estás seguro de finalizar el partido? Esta acción no se puede deshacer.')) {
      return
    }
    
    setLoading(true)
    try {
      const { partidoService } = await import('../../services/partidoService')
      await partidoService.finalizar(partido.id, {
        golesLocal: marcador.local,
        golesVisitante: marcador.visitante
      })
      
      setEstadoPartido(ESTADOS_PARTIDO.FINALIZADO)
      registrarEvento(TIPOS_EVENTO.FIN, null, null, 'Partido finalizado')
      
      onPartidoUpdated && onPartidoUpdated()
    } catch (error) {
      console.error('[MatchCenter] Error finalizando partido:', error)
      alert('Error al finalizar el partido')
    } finally {
      setLoading(false)
    }
  }
  
  // Registro de eventos
  const registrarEvento = async (tipo, equipoId, jugadorId, descripcion, datosAdicionales = {}) => {
    const minuto = Math.floor(tiempoTranscurrido / 60)
    
    const evento = {
      tipo,
      partidoId: partido.id,
      equipoId,
      jugadorId,
      minuto,
      descripcion,
      ...datosAdicionales
    }
    
    try {
      const { partidoService } = await import('../../services/partidoService')
      await partidoService.registrarEvento(partido.id, evento)
      
      setEventos(prev => [...prev, { ...evento, id: Date.now(), timestamp: new Date() }])
      
      // Actualizar marcador si es gol
      if (tipo === TIPOS_EVENTO.GOL) {
        if (equipoId === partido.equipoLocalId) {
          setMarcador(prev => ({ ...prev, local: prev.local + 1 }))
        } else {
          setMarcador(prev => ({ ...prev, visitante: prev.visitante + 1 }))
        }
      }
    } catch (error) {
      console.error('[MatchCenter] Error registrando evento:', error)
    }
  }
  
  // Handlers para botones de equipos
  const abrirSelectorJugadores = (equipoId, tipoEvento) => {
    const isLocal = equipoId === partido.equipoLocalId
    const titulo = tipoEvento === TIPOS_EVENTO.GOL 
      ? `Registrar Gol - ${isLocal ? partido.equipoLocalNombre : partido.equipoVisitanteNombre}`
      : `Registrar Tarjeta - ${isLocal ? partido.equipoLocalNombre : partido.equipoVisitanteNombre}`
    
    const color = tipoEvento === TIPOS_EVENTO.GOL 
      ? 'green' 
      : tipoEvento === TIPOS_EVENTO.TARJETA_AMARILLA 
        ? 'yellow' 
        : 'red'
    
    // Enriquecer jugadores con información de suspensiones
    const enriquecerJugadores = (jugadores) => {
      return jugadores.map(jugador => {
        const sancion = suspensiones.find(s => s.jugadorId === jugador.id && s.partidosRestantes > 0)
        if (sancion) {
          return {
            ...jugador,
            suspensionRestante: sancion.partidosRestantes,
            estaSuspendido: true,
            motivoSuspension: sancion.motivo
          }
        }
        return jugador
      })
    }
    
    const jugadoresBase = isLocal ? jugadoresLocal : jugadoresVisitante
    const jugadoresEnriquecidos = enriquecerJugadores(jugadoresBase)
    
    setSelectorConfig({
      equipoId,
      tipoEvento,
      titulo,
      color,
      jugadores: jugadoresEnriquecidos
    })
    
    setShowSelectorJugadores(true)
  }
  
  const onJugadorSeleccionado = async (datos) => {
    const { tipoEvento, equipoId } = selectorConfig
    
    // JugadorSelector envía: { jugador, tipoGol }
    const jugador = datos?.jugador || datos
    const tipoGol = datos?.tipoGol || 'NORMAL'
    
    let descripcion = ''
    let datosAdicionales = {}
    
    if (tipoEvento === TIPOS_EVENTO.GOL) {
      descripcion = `Gol de ${jugador.nombre}`
      if (tipoGol && tipoGol !== 'NORMAL') {
        datosAdicionales.tipoGol = tipoGol
        descripcion += ` (${tipoGol})`
      }
      await registrarEvento(tipoEvento, equipoId, jugador.id, descripcion, datosAdicionales)
      setShowSelectorJugadores(false)
    } else if (tipoEvento === TIPOS_EVENTO.TARJETA_AMARILLA) {
      // Verificar si el jugador ya tiene una amarilla en este partido
      const amarillasPrevias = eventos.filter(e => 
        e.tipo === TIPOS_EVENTO.TARJETA_AMARILLA && 
        e.jugadorId === jugador.id
      ).length
      
      if (amarillasPrevias >= 1) {
        // Segunda amarilla = ROJA (doble amarilla)
        setShowSelectorJugadores(false)
        setSancionConfig({
          jugador,
          equipoId,
          partidos: 1,
          motivo: `Doble amarilla en minuto ${Math.floor(tiempoTranscurrido / 60)}`,
          esDobleAmarilla: true // Flag para indicar que viene de doble amarilla
        })
        setShowSancionModal(true)
        return
      }
      
      // Primera amarilla normal
      descripcion = `Tarjeta amarilla para ${jugador.nombre}`
      await registrarEvento(tipoEvento, equipoId, jugador.id, descripcion, datosAdicionales)
      setShowSelectorJugadores(false)
    } else if (tipoEvento === TIPOS_EVENTO.TARJETA_ROJA) {
      // Para tarjeta roja: abrir modal de sanción primero
      setShowSelectorJugadores(false)
      setSancionConfig({
        jugador,
        equipoId,
        partidos: 1, // Default 1 partido
        motivo: `Tarjeta roja en minuto ${Math.floor(tiempoTranscurrido / 60)}`
      })
      setShowSancionModal(true)
      return
    }
  }
  
  // Aplicar sanción después de configurarla en el modal
  const aplicarSancion = async () => {
    const { jugador, equipoId, partidos, motivo } = sancionConfig
    
    if (!jugador || !equipoId) return
    
    // Crear nueva sanción
    const nuevaSancion = {
      jugadorId: jugador.id,
      jugadorNombre: `${jugador.nombre} ${jugador.apellido || ''}`,
      equipoId,
      partidosRestantes: partidos,
      fechaSancion: new Date().toISOString(),
      motivo: motivo || 'Tarjeta roja',
      partidoId: partido?.id
    }
    
    setSuspensiones(prev => [...prev, nuevaSancion])
    
    // Actualizar jugadores locales/visitantes para marcar suspensión
    const actualizarJugadores = (jugadores) => {
      return jugadores.map(j => {
        if (j.id === jugador.id) {
          return { ...j, suspensionRestante: partidos, estaSuspendido: true }
        }
        return j
      })
    }
    
    // Determinar si es equipo local o visitante
    if (equipoId === partido?.equipoLocalId) {
      setJugadoresLocal(prev => actualizarJugadores(prev))
    } else {
      setJugadoresVisitante(prev => actualizarJugadores(prev))
    }
    
    // Si es doble amarilla, registrar primero la segunda amarilla
    if (sancionConfig.esDobleAmarilla) {
      const descAmarilla = `Segunda tarjeta amarilla para ${jugador.nombre}`
      await registrarEvento(TIPOS_EVENTO.TARJETA_AMARILLA, equipoId, jugador.id, descAmarilla, {
        esSegundaAmarilla: true
      })
    }
    
    // Registrar evento de tarjeta roja con info de suspensión
    const esDobleAmarilla = sancionConfig.esDobleAmarilla
    const descripcion = esDobleAmarilla 
      ? `Tarjeta roja para ${jugador.nombre} - Doble amarilla (${partidos} partido${partidos > 1 ? 's' : ''} de suspensión)`
      : `Tarjeta roja para ${jugador.nombre} (${partidos} partido${partidos > 1 ? 's' : ''} de suspensión)`
    await registrarEvento(TIPOS_EVENTO.TARJETA_ROJA, equipoId, jugador.id, descripcion, {
      suspensionAutomatica: true,
      partidosSuspension: partidos,
      motivoSancion: motivo,
      esDobleAmarilla: esDobleAmarilla || false
    })
    
    setShowSancionModal(false)
    
    // Guardar suspensiones en localStorage para persistencia
    const sancionesGuardadas = JSON.parse(localStorage.getItem(`suspensiones_${partido?.id}`) || '[]')
    localStorage.setItem(`suspensiones_${partido?.id}`, JSON.stringify([...sancionesGuardadas, nuevaSancion]))
  }
  
  // Cancelar sanción (solo registra la tarjeta roja sin suspensión)
  const cancelarSancion = async () => {
    const { jugador, equipoId, esDobleAmarilla } = sancionConfig
    if (!jugador || !equipoId) {
      setShowSancionModal(false)
      return
    }
    
    // Si es doble amarilla, registrar primero la segunda amarilla
    if (esDobleAmarilla) {
      const descAmarilla = `Segunda tarjeta amarilla para ${jugador.nombre}`
      await registrarEvento(TIPOS_EVENTO.TARJETA_AMARILLA, equipoId, jugador.id, descAmarilla, {
        esSegundaAmarilla: true
      })
    }
    
    // Solo registrar la tarjeta roja sin suspensión adicional
    const descripcion = esDobleAmarilla 
      ? `Tarjeta roja para ${jugador.nombre} - Doble amarilla`
      : `Tarjeta roja para ${jugador.nombre}`
    await registrarEvento(TIPOS_EVENTO.TARJETA_ROJA, equipoId, jugador.id, descripcion, {
      suspensionAutomatica: false,
      esDobleAmarilla: esDobleAmarilla || false
    })
    
    setShowSancionModal(false)
  }
  
  // Render helpers
  const getEstadoLabel = () => {
    switch (estadoPartido) {
      case ESTADOS_PARTIDO.SIN_INICIAR: return 'Sin Iniciar'
      case ESTADOS_PARTIDO.EN_JUEGO: return 'En Juego'
      case ESTADOS_PARTIDO.PAUSADO: return 'Pausado'
      case ESTADOS_PARTIDO.ENTRETIEMPO: return 'Entretiempo'
      case ESTADOS_PARTIDO.TIEMPO_EXTRA: return 'Tiempo Extra'
      case ESTADOS_PARTIDO.FINALIZADO: return 'Finalizado'
      default: return 'Desconocido'
    }
  }
  
  const getEstadoColor = () => {
    switch (estadoPartido) {
      case ESTADOS_PARTIDO.SIN_INICIAR: return 'gray'
      case ESTADOS_PARTIDO.EN_JUEGO: return 'green'
      case ESTADOS_PARTIDO.PAUSADO: return 'yellow'
      case ESTADOS_PARTIDO.ENTRETIEMPO: return 'blue'
      case ESTADOS_PARTIDO.TIEMPO_EXTRA: return 'purple'
      case ESTADOS_PARTIDO.FINALIZADO: return 'success'
      default: return 'gray'
    }
  }
  
  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-gray-900 to-black border-b border-white/10 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={onClose}>
            ✕ Cerrar
          </Button>
          <div>
            <h1 className="text-xl font-bold text-white">Match Center</h1>
            <p className="text-sm text-white/60">
              {partido.faseNombre} • Jornada {partido.jornada}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <Badge variant={getEstadoColor()} className="text-sm px-4 py-2">
            <Activity className="w-4 h-4 mr-2" />
            {getEstadoLabel()}
          </Badge>
          
          {partido.arbitroNombre && (
            <span className="text-sm text-white/60">
              Árbitro: {partido.arbitroNombre}
            </span>
          )}
          
          {/* Botón de Configuración */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowConfigMenu(!showConfigMenu)}
              className="border-white/20 hover:bg-white/10"
            >
              <Settings className="w-4 h-4 mr-2" />
              Config
            </Button>
            
            {/* Menú desplegable de configuración */}
            {showConfigMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-gray-900 border border-white/20 rounded-md shadow-lg z-50">
                <div className="p-2">
                  <button
                    onClick={() => {
                      limpiarCronometro()
                      setShowConfigMenu(false)
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-white/10 rounded-md transition-colors"
                  >
                    Limpiar Cronómetro
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      
      {/* Área Principal - Un solo scroll general */}
      <main className="flex-1 overflow-auto">
        <div className="flex min-h-full min-w-max">
          {/* Equipo Local - Panel Izquierdo */}
          <div className="w-80">
            <EquipoPanel
              esLocal={true}
              equipoId={partido.equipoLocalId}
              equipoNombre={partido.equipoLocalNombre}
              equipoLogo={partido.equipoLocalLogo}
              marcador={marcador.local}
              colorEquipo={partido.equipoLocalColor || '#10b981'}
              eventos={eventos.filter(e => e.equipoId === partido.equipoLocalId)}
              jugadores={jugadoresLocal}
              onGol={() => abrirSelectorJugadores(partido.equipoLocalId, TIPOS_EVENTO.GOL)}
              onTarjetaAmarilla={() => abrirSelectorJugadores(partido.equipoLocalId, TIPOS_EVENTO.TARJETA_AMARILLA)}
              onTarjetaRoja={() => abrirSelectorJugadores(partido.equipoLocalId, TIPOS_EVENTO.TARJETA_ROJA)}
              disabled={estadoPartido !== ESTADOS_PARTIDO.EN_JUEGO}
            />
          </div>
          
          {/* Centro - Cronómetro y Controles */}
          <div className="w-80 bg-gradient-to-b from-gray-900 to-black border-x border-white/10">
            {/* Cronómetro Principal */}
            <div className="p-4 flex flex-col items-center justify-center">
              <Cronometro
                tiempo={tiempoTranscurrido}
                estado={estadoPartido}
              />
              
              {/* Marcador Central */}
              <div className="mt-4 text-center">
                <div className="flex items-center justify-center space-x-4 text-5xl font-bold text-white font-mono">
                  <span className="text-4xl">{marcador.local}</span>
                  <span className="text-white/40">-</span>
                  <span className="text-4xl">{marcador.visitante}</span>
                </div>
                <p className="text-sm text-white/60 mt-1">Marcador</p>
              </div>
            </div>
            
            {/* Controles */}
            <div className="p-4 border-t border-white/10 space-y-3">
              <div className="text-center p-2 bg-white/5 rounded text-xs text-white/50">
                Estado: {estadoPartido} | puedeIniciar: {String(banderas.puedeIniciar)}
              </div>
              
              {/* Botones de control */}
              <div className="flex justify-center gap-4">
                {/* Botón dinámico: INICIAR / PAUSAR / REANUDAR */}
                <div className="flex flex-col items-center space-y-2">
                  <button
                    onClick={() => {
                      if (estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR) {
                        iniciarPartido()
                      } else if (estadoPartido === ESTADOS_PARTIDO.EN_JUEGO) {
                        pausarPartido()
                      } else if (estadoPartido === ESTADOS_PARTIDO.PAUSADO) {
                        reanudarPartido()
                      }
                    }}
                    disabled={loading || estadoPartido === ESTADOS_PARTIDO.FINALIZADO || estadoPartido === ESTADOS_PARTIDO.ENTRETIEMPO}
                    style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      backgroundColor: estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR ? '#22c55e' : 
                                      estadoPartido === ESTADOS_PARTIDO.EN_JUEGO ? '#f59e0b' : 
                                      estadoPartido === ESTADOS_PARTIDO.PAUSADO ? '#3b82f6' : '#6b7280',
                      border: `3px solid ${estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR ? '#16a34a' : 
                                           estadoPartido === ESTADOS_PARTIDO.EN_JUEGO ? '#d97706' : 
                                           estadoPartido === ESTADOS_PARTIDO.PAUSADO ? '#2563eb' : '#4b5563'}`,
                      cursor: (loading || estadoPartido === ESTADOS_PARTIDO.FINALIZADO) ? 'not-allowed' : 'pointer',
                      opacity: (loading || estadoPartido === ESTADOS_PARTIDO.FINALIZADO) ? 0.5 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '24px',
                      fontWeight: 'bold',
                      boxShadow: estadoPartido !== ESTADOS_PARTIDO.FINALIZADO ? `0 0 20px ${estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR ? '#22c55e' : estadoPartido === ESTADOS_PARTIDO.EN_JUEGO ? '#f59e0b' : '#3b82f6'}80` : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR ? '▶' : 
                     estadoPartido === ESTADOS_PARTIDO.EN_JUEGO ? '⏸' : 
                     estadoPartido === ESTADOS_PARTIDO.PAUSADO ? '▶' : '■'}
                  </button>
                  <span className="text-white font-bold text-sm">
                    {estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR ? 'INICIAR' : 
                     estadoPartido === ESTADOS_PARTIDO.EN_JUEGO ? 'PAUSAR' : 
                     estadoPartido === ESTADOS_PARTIDO.PAUSADO ? 'REANUDAR' : 'FINALIZADO'}
                  </span>
                </div>

                {/* Botón FINALIZAR - siempre visible */}
                <div className="flex flex-col items-center space-y-2">
                  <button
                    onClick={finalizarPartido}
                    disabled={loading || estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR || estadoPartido === ESTADOS_PARTIDO.FINALIZADO}
                    style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      backgroundColor: '#ef4444',
                      border: '3px solid #dc2626',
                      cursor: (loading || estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR || estadoPartido === ESTADOS_PARTIDO.FINALIZADO) ? 'not-allowed' : 'pointer',
                      opacity: (loading || estadoPartido === ESTADOS_PARTIDO.SIN_INICIAR || estadoPartido === ESTADOS_PARTIDO.FINALIZADO) ? 0.4 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '24px',
                      fontWeight: 'bold',
                      boxShadow: (estadoPartido !== ESTADOS_PARTIDO.SIN_INICIAR && estadoPartido !== ESTADOS_PARTIDO.FINALIZADO) ? '0 0 20px #ef444480' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    ■
                  </button>
                  <span className="text-white font-bold text-sm">
                    FINALIZAR
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Equipo Visitante - Panel Derecho */}
          <div className="w-80">
            <EquipoPanel
              esLocal={false}
              equipoId={partido.equipoVisitanteId}
              equipoNombre={partido.equipoVisitanteNombre}
              equipoLogo={partido.equipoVisitanteLogo}
              marcador={marcador.visitante}
              colorEquipo={partido.equipoVisitanteColor || '#ef4444'}
              eventos={eventos.filter(e => e.equipoId === partido.equipoVisitanteId)}
              jugadores={jugadoresVisitante}
              onGol={() => abrirSelectorJugadores(partido.equipoVisitanteId, TIPOS_EVENTO.GOL)}
              onTarjetaAmarilla={() => abrirSelectorJugadores(partido.equipoVisitanteId, TIPOS_EVENTO.TARJETA_AMARILLA)}
              onTarjetaRoja={() => abrirSelectorJugadores(partido.equipoVisitanteId, TIPOS_EVENTO.TARJETA_ROJA)}
              disabled={estadoPartido !== ESTADOS_PARTIDO.EN_JUEGO}
            />
          </div>
        </div>
        
        {/* Timeline de Eventos - Al final del scroll */}
        <div className="w-full bg-gray-900 border-t border-white/10 p-4">
          <EventoTimeline 
            eventos={eventos} 
            equipoLocalId={partido.equipoLocalId}
            equipoLocalNombre={partido.equipoLocalNombre}
            equipoVisitanteNombre={partido.equipoVisitanteNombre}
          />
        </div>
      </main>
      
      {/* Modal de Selector de Jugadores */}
      <AnimatePresence>
        {showSelectorJugadores && (
          <JugadorSelector
            isOpen={showSelectorJugadores}
            onClose={() => setShowSelectorJugadores(false)}
            jugadores={selectorConfig.jugadores}
            tipoEvento={selectorConfig.tipoEvento}
            titulo={selectorConfig.titulo}
            color={selectorConfig.color}
            onSelect={onJugadorSeleccionado}
          />
        )}
      </AnimatePresence>
      
      {/* Modal de Sanción (Tarjeta Roja / Doble Amarilla) */}
      <AnimatePresence>
        {showSancionModal && (
          <Modal
            isOpen={showSancionModal}
            onClose={cancelarSancion}
            title={sancionConfig.esDobleAmarilla ? "🟨🟨 Doble Amarilla = 🟥 Roja" : "⚠️ Configurar Sanción"}
            size="md"
          >
            <div className="space-y-6">
              {/* Info del jugador */}
              <div className={`${sancionConfig.esDobleAmarilla ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-red-500/10 border-red-500/30'} border rounded-lg p-4`}>
                <p className="text-white font-medium">
                  Jugador: <span className={sancionConfig.esDobleAmarilla ? 'text-yellow-400' : 'text-red-400'}>{sancionConfig.jugador?.nombre} {sancionConfig.jugador?.apellido}</span>
                </p>
                <p className="text-white/60 text-sm mt-1">
                  {sancionConfig.esDobleAmarilla 
                    ? `Segunda tarjeta amarilla (doble amarilla) en minuto ${Math.floor(tiempoTranscurrido / 60)}`
                    : `Tarjeta roja recibida en el minuto ${Math.floor(tiempoTranscurrido / 60)}`}
                </p>
                {sancionConfig.esDobleAmarilla && (
                  <p className="text-yellow-400/80 text-xs mt-2">
                    El jugador ya tenía una tarjeta amarilla previa en este partido.
                  </p>
                )}
              </div>
              
              {/* Configuración de partidos de suspensión */}
              <div>
                <label className="block text-white/80 text-sm mb-2">
                  Partidos de suspensión:
                </label>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setSancionConfig(prev => ({ ...prev, partidos: Math.max(1, prev.partidos - 1) }))}
                    className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
                  >
                    -
                  </button>
                  <span className="text-2xl font-bold text-white w-12 text-center">
                    {sancionConfig.partidos}
                  </span>
                  <button
                    onClick={() => setSancionConfig(prev => ({ ...prev, partidos: prev.partidos + 1 }))}
                    className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
                <p className="text-white/50 text-xs mt-2">
                  El jugador quedará suspendido para los próximos {sancionConfig.partidos} partido(s)
                </p>
              </div>
              
              {/* Motivo de la sanción */}
              <div>
                <label className="block text-white/80 text-sm mb-2">
                  Motivo (opcional):
                </label>
                <input
                  type="text"
                  value={sancionConfig.motivo}
                  onChange={(e) => setSancionConfig(prev => ({ ...prev, motivo: e.target.value }))}
                  placeholder="Ej: Tarjeta roja por conducta violenta"
                  className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-red-500"
                />
              </div>
              
              {/* Aviso importante */}
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                <p className="text-yellow-400 text-sm">
                  <strong>Nota:</strong> El jugador quedará bloqueado para ser seleccionado en eventos durante la suspensión.
                </p>
              </div>
              
              {/* Botones */}
              <div className="flex space-x-3 pt-4 border-t border-white/10">
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={cancelarSancion}
                >
                  {sancionConfig.esDobleAmarilla ? 'Solo Registrar Roja' : 'Solo Registrar Tarjeta'}
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={aplicarSancion}
                >
                  {sancionConfig.esDobleAmarilla ? 'Aplicar Sanción Doble Amarilla' : `Aplicar Sanción (${sancionConfig.partidos} partido${sancionConfig.partidos > 1 ? 's' : ''})`}
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}

/**
 * Sub-componente: Panel de Equipo (Local o Visitante)
 */
const EquipoPanel = ({ 
  esLocal, 
  equipoNombre, 
  equipoLogo, 
  marcador, 
  colorEquipo,
  eventos,
  jugadores,
  onGol,
  onTarjetaAmarilla,
  onTarjetaRoja,
  disabled
}) => {
  // Obtener últimos 3 eventos para mostrar
  const ultimosEventos = eventos.slice(-3).reverse()
  
  return (
    <div 
      className="flex flex-col"
      style={{ 
        background: `linear-gradient(135deg, ${colorEquipo}15 0%, transparent 50%)` 
      }}
    >
      {/* Header del Equipo */}
      <div className="p-4 flex items-center space-x-3 border-b border-white/10 flex-shrink-0">
        {equipoLogo ? (
          <img 
            src={equipoLogo} 
            alt={equipoNombre}
            className="w-12 h-12 rounded-full object-cover bg-white/10"
          />
        ) : (
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
            style={{ backgroundColor: `${colorEquipo}30`, color: colorEquipo }}
          >
            {equipoNombre?.charAt(0)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-white truncate">{equipoNombre}</h2>
          <p className="text-sm text-white/60">{esLocal ? 'Local' : 'Visitante'}</p>
        </div>
      </div>
      
      {/* Marcador del Equipo */}
      <div className="px-4 py-3 flex-shrink-0">
        <div 
          className="text-4xl font-bold text-center py-3 rounded-xl"
          style={{ 
            backgroundColor: `${colorEquipo}20`,
            color: colorEquipo,
            border: `2px solid ${colorEquipo}40`
          }}
        >
          {marcador}
        </div>
      </div>
      
      {/* Botones de Acción */}
      <div className="px-4 py-3 space-y-2 flex-shrink-0">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={onGol}
          disabled={disabled}
          style={{ 
            backgroundColor: colorEquipo,
            borderColor: colorEquipo 
          }}
        >
          <Trophy className="w-5 h-5 mr-2" />
          GOL
        </Button>
        
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={onTarjetaAmarilla}
            disabled={disabled}
            style={{ borderColor: '#eab308', color: '#eab308' }}
          >
            <div className="w-4 h-5 bg-yellow-500 rounded mr-2" />
            Amarilla
          </Button>
          
          <Button
            variant="outline"
            className="w-full"
            onClick={onTarjetaRoja}
            disabled={disabled}
            style={{ borderColor: '#ef4444', color: '#ef4444' }}
          >
            <div className="w-4 h-5 bg-red-500 rounded mr-2" />
            Roja
          </Button>
        </div>
      </div>
      
      {/* Lista de Jugadores del Equipo */}
      <div className="px-4 py-3 border-t border-white/10">
        <h3 className="text-sm font-medium text-white/60 mb-3 flex items-center">
          <Users className="w-4 h-4 mr-2" />
          Jugadores ({jugadores?.length || 0})
        </h3>
        
        <div className="space-y-2">
          {jugadores?.length === 0 ? (
            <p className="text-sm text-white/40 text-center py-4">
              Cargando jugadores...
            </p>
          ) : (
            jugadores.map((jugador) => (
              <motion.div
                key={jugador.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-base font-mono text-white/60 w-8">
                    #{jugador.numeroCamiseta || '--'}
                  </span>
                  <div>
                    <p className="text-base text-white font-medium">
                      {jugador.nombres} {jugador.apellidos}
                    </p>
                    <p className="text-sm text-white/40">
                      {jugador.posicion}
                    </p>
                  </div>
                </div>
                {jugador.fotoUrl ? (
                  <img 
                    src={jugador.fotoUrl} 
                    alt={jugador.nombres}
                    className="w-10 h-10 rounded-full object-cover bg-white/10"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-white/40" />
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Últimos Eventos del Equipo - Compacto */}
      <div className="px-3 py-2 border-t border-white/10">
        <h3 className="text-xs font-medium text-white/60 mb-2 flex items-center">
          <History className="w-3 h-3 mr-1" />
          Eventos
        </h3>
        
        <div className="space-y-1">
          {ultimosEventos.length === 0 ? (
            <p className="text-xs text-white/40 text-center py-1">
              Sin eventos
            </p>
          ) : (
            ultimosEventos.map((evento, index) => (
              <motion.div
                key={evento.id || index}
                initial={{ opacity: 0, x: esLocal ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center space-x-2 p-1 rounded bg-white/5"
              >
                <span className="text-xs font-mono text-white/60">
                  {evento.minuto}'
                </span>
                <span className="text-xs text-white truncate">
                  {evento.descripcion}
                </span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default MatchCenter
