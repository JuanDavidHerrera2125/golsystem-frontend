import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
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
import Historicos from '../pages/historicos/Historicos'

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      
      {/* Torneos */}
      <Route path="/torneos" element={<TorneosList />} />
      <Route path="/torneos/crear" element={<CrearTorneo />} />
      <Route path="/torneos/:id" element={<TorneoDetail />} />
      
      {/* Equipos */}
      <Route path="/equipos" element={<EquiposList />} />
      <Route path="/equipos/crear" element={<CrearEquipo />} />
      <Route path="/equipos/:id" element={<EquipoDetail />} />
      
      {/* Jugadores */}
      <Route path="/jugadores" element={<JugadoresList />} />
      <Route path="/jugadores/crear" element={<CrearJugador />} />
      <Route path="/jugadores/:id" element={<JugadorDetail />} />
      
      {/* Partidos */}
      <Route path="/partidos" element={<PartidosList />} />
      <Route path="/partidos/:id" element={<PartidoDetail />} />
      
      {/* Históricos */}
      <Route path="/historicos" element={<Historicos />} />
      
      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default AppRoutes
