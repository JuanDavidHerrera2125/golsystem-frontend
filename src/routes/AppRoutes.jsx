import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useParams, useNavigate, useLocation } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import Dashboard from '../pages/dashboard/Dashboard'
import TorneosList from '../pages/torneos/TorneosList'
import CrearTorneo from '../pages/torneos/CrearTorneo'
import TorneoDetail from '../pages/torneos/TorneoDetail'
import EquiposList from '../pages/equipos/EquiposList'
import CrearEquipo from '../pages/equipos/CrearEquipo'
import EquipoDetail from '../pages/equipos/EquipoDetail'
import JugadoresList from '../pages/jugadores/JugadoresList'
import CrearJugador from '../pages/jugadores/CrearJugador'
import JugadorDetail from '../pages/jugadores/JugadorDetail'
import PartidosList from '../pages/partidos/PartidosList'
import PartidoDetail from '../pages/partidos/PartidoDetail'
import MatchCenter from '../components/partidos/MatchCenter'
import Historicos from '../pages/historicos/Historicos'
import AdminDashboard from '../pages/admin/AdminDashboard'
import { matchService } from '../services/matchService'
import { teamService } from '../services/teamService'

// Wrapper para MatchCenter que carga datos del partido
const MatchCenterWrapper = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [partido, setPartido] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadMatch = async () => {
      // Resetear estado al cargar
      setLoading(true)
      setPartido(null)
      
      try {
        console.log('[AppRoutes] Cargando partido ID:', id, 'Location:', location.key)
        const data = await matchService.getById(id)
        
        console.log('[AppRoutes] Datos RAW del backend:')
        console.log('  - data.equipoLocal:', data.equipoLocal)
        console.log('  - data.equipoVisitante:', data.equipoVisitante)
        console.log('  - data.equipoLocalId:', data.equipoLocalId)
        console.log('  - data.equipoVisitanteId:', data.equipoVisitanteId)
        
        // Extraer IDs de equipos
        const localId = data.equipoLocal?.id || data.equipoLocalId || data.localId
        const visitanteId = data.equipoVisitante?.id || data.equipoVisitanteId || data.visitanteId
        
        // Si los datos de equipos no están completos, cargarlos del servicio de equipos
        let localData = data.equipoLocal
        let visitanteData = data.equipoVisitante
        
        if ((!localData || !localData.nombre) && localId) {
          console.log('[AppRoutes] Cargando datos del equipo local ID:', localId)
          try {
            localData = await teamService.getById(localId)
            console.log('[AppRoutes] Datos equipo local recibidos:', localData)
          } catch (e) {
            console.error('[AppRoutes] Error cargando equipo local:', e)
          }
        }
        
        if ((!visitanteData || !visitanteData.nombre) && visitanteId) {
          console.log('[AppRoutes] Cargando datos del equipo visitante ID:', visitanteId)
          try {
            visitanteData = await teamService.getById(visitanteId)
            console.log('[AppRoutes] Datos equipo visitante recibidos:', visitanteData)
          } catch (e) {
            console.error('[AppRoutes] Error cargando equipo visitante:', e)
          }
        }
        
        // Enriquecer datos del partido
        const enrichedPartido = {
          ...data,
          id: data.id,
          equipoLocalId: localId,
          equipoVisitanteId: visitanteId,
          equipoLocalNombre: localData?.nombre || data.equipoLocalNombre || 'Equipo Local',
          equipoVisitanteNombre: visitanteData?.nombre || data.equipoVisitanteNombre || 'Equipo Visitante',
          equipoLocalLogo: localData?.logoUrl || localData?.logo || data.equipoLocalLogo || null,
          equipoVisitanteLogo: visitanteData?.logoUrl || visitanteData?.logo || data.equipoVisitanteLogo || null,
          equipoLocalColor: localData?.color || data.equipoLocalColor || '#10b981',
          equipoVisitanteColor: visitanteData?.color || data.equipoVisitanteColor || '#ef4444',
          torneoNombre: data.torneo?.nombre || data.torneoNombre || 'Torneo',
          faseNombre: data.fase?.nombre || data.faseNombre || 'Fase',
          jornada: data.jornada || 1,
          golesLocal: data.golesLocal || 0,
          golesVisitante: data.golesVisitante || 0
        }
        
        console.log('[AppRoutes] Partido FINAL:')
        console.log('  - Local:', enrichedPartido.equipoLocalNombre, '(ID:', enrichedPartido.equipoLocalId + ')')
        console.log('  - Visitante:', enrichedPartido.equipoVisitanteNombre, '(ID:', enrichedPartido.equipoVisitanteId + ')')
        
        setPartido(enrichedPartido)
      } catch (error) {
        console.error('[AppRoutes] Error loading match:', error)
      } finally {
        setLoading(false)
      }
    }
    loadMatch()
  }, [id, location.key])

  if (loading) {
    return <div style={{padding: '20px', color: 'white'}}>Cargando partido...</div>
  }

  if (!partido) {
    return <div style={{padding: '20px', color: 'white'}}>Partido no encontrado</div>
  }

  return (
    <MatchCenter 
      partido={partido} 
      onClose={() => navigate(-1)} 
      onPartidoUpdated={() => {}}
    />
  )
}

const AppRoutes = () => {
  const location = useLocation()
  
  // Componente para hacer scroll al top al navegar
  const ScrollToTop = () => {
    const { pathname } = useLocation()
    
    useEffect(() => {
      window.scrollTo(0, 0)
    }, [pathname])
    
    return null
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* El Layout envuelve a todo el sistema - persistencia del Sidebar */}
        <Route path="/" element={<AppLayout />}>
          {/* Redirección raíz a dashboard */}
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard */}
          <Route path="dashboard" element={<Dashboard key={location.key} />} />

          {/* Torneos - con key para forzar recarga al navegar */}
          <Route path="torneos" element={<TorneosList key={location.key} />} />
          <Route path="torneos/crear" element={<CrearTorneo key={location.key} />} />
          <Route path="torneos/:id" element={<TorneoDetail key={location.key} />} />
          <Route path="torneos/editar/:id" element={<CrearTorneo key={location.key} />} />

          {/* Equipos */}
          <Route path="equipos" element={<EquiposList key={location.key} />} />
          <Route path="equipos/crear" element={<CrearEquipo key={location.key} />} />
          <Route path="equipos/:id" element={<EquipoDetail key={location.key} />} />
          <Route path="equipos/editar/:id" element={<CrearEquipo key={location.key} />} />
          <Route path="equipos/:equipoId/jugadores/crear" element={<CrearJugador key={location.key} />} />

          {/* Jugadores */}
          <Route path="jugadores" element={<JugadoresList key={location.key} />} />
          <Route path="jugadores/crear" element={<CrearJugador key={location.key} />} />
          <Route path="jugadores/:id" element={<JugadorDetail key={location.key} />} />
          <Route path="jugadores/editar/:id" element={<CrearJugador key={location.key} />} />

          {/* Partidos */}
          <Route path="partidos" element={<PartidosList key={location.key} />} />
          <Route path="partidos/:id" element={<PartidoDetail key={location.key} />} />
          <Route path="partidos/:id/match-center" element={<MatchCenterWrapper key={location.key} />} />
          <Route path="partidos/editar/:id" element={<PartidoDetail key={location.key} />} />
          <Route path="partidos/crear" element={<PartidoDetail key={location.key} />} />

          {/* Históricos */}
          <Route path="historicos" element={<Historicos key={location.key} />} />

          {/* Administración */}
          <Route path="admin" element={<AdminDashboard key={location.key} />} />

          {/* Catch all - redirige a dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </>
  )
}

export default AppRoutes
