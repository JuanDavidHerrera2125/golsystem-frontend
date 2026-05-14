import React from 'react'
import { motion } from 'framer-motion'
import { Menu, Bell, Search, Settings, User } from 'lucide-react'
import { useUIStore } from '../../store/uiStore'
import { Link, useLocation } from 'react-router-dom'

const Header = () => {
  const { toggleSidebar } = useUIStore()
  const location = useLocation()
  
  const getPageTitle = () => {
    const pathMap = {
      '/dashboard': 'Dashboard',
      '/torneos': 'Torneos',
      '/equipos': 'Equipos',
      '/jugadores': 'Jugadores',
      '/partidos': 'Partidos',
      '/historicos': 'Históricos'
    }
    const path = location.pathname
    if (path.startsWith('/torneos/')) return 'Detalle de Torneo'
    if (path.startsWith('/equipos/')) return 'Detalle de Equipo'
    if (path.startsWith('/jugadores/')) return 'Detalle de Jugador'
    if (path.startsWith('/partidos/')) return 'Detalle de Partido'
    if (path.startsWith('/admin')) return 'Administración'
    return pathMap[path] || 'Dashboard'
  }

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="glass-card border-b border-white/10 px-6 py-4"
    >
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center space-x-4">
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-white/60 hover:text-white transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="hidden md:flex items-center space-x-2 text-white/60">
            <span className="text-sm">Inicio</span>
            <span>/</span>
            <span className="text-sm text-white">{getPageTitle()}</span>
          </div>
        </div>

        {/* Center - Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              placeholder="Buscar torneos, equipos, jugadores..."
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-neon-green/50 focus:bg-white/10 transition-all"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-neon-green rounded-full animate-pulse"></span>
          </motion.button>

          <Link to="/admin">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
            >
              <Settings className="w-5 h-5" />
            </motion.button>
          </Link>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-2 pl-3 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl cursor-pointer"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-neon-green to-green-500 rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-white">Admin</p>
              <p className="text-xs text-white/60">Administrador</p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.header>
  )
}

export default Header
