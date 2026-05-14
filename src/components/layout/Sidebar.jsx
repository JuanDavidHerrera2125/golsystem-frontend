import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Home,
  Trophy,
  Users,
  User,
  Calendar,
  History,
  Settings,
  BarChart3,
  Menu,
  X
} from 'lucide-react'
import { useUIStore } from '../../store/uiStore'

const menuItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: Trophy, label: 'Torneos', path: '/torneos' },
  { icon: Users, label: 'Equipos', path: '/equipos' },
  { icon: User, label: 'Jugadores', path: '/jugadores' },
  { icon: Calendar, label: 'Partidos', path: '/partidos' },
  { icon: History, label: 'Históricos', path: '/historicos' },
  { icon: Settings, label: 'Administración', path: '/admin' },
]

const Sidebar = () => {
  const location = useLocation()
  const { isSidebarOpen, toggleSidebar } = useUIStore()
  const [isDesktop, setIsDesktop] = React.useState(window.innerWidth >= 1024)

  React.useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <>
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: isDesktop ? 0 : (isSidebarOpen ? 0 : -280),
          transition: { type: 'spring', stiffness: 300, damping: 30 }
        }}
        className="fixed left-0 top-0 h-full w-64 glass-card z-50 lg:translate-x-0 lg:static lg:z-0"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-neon-green to-green-500 rounded-xl flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-neon-green to-electric-blue bg-clip-text text-transparent">
                GolSystem V2
              </h1>
            </div>
            <button
              onClick={toggleSidebar}
              className="lg:hidden text-white/60 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {menuItems.map((item, index) => {
                const Icon = item.icon
                // Usar startsWith para mantener activo en subrutas (/torneos/crear, /torneos/editar/2)
                const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)

                return (
                  <motion.li
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={item.path}
                      className={`sidebar-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        if (window.innerWidth < 1024) {
                          toggleSidebar()
                        }
                      }}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-neon-green' : 'text-white/60'}`} />
                      <span className={`font-medium ${isActive ? 'text-neon-green' : 'text-white/80'}`}>
                        {item.label}
                      </span>
                    </Link>
                  </motion.li>
                )
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-white/10">
            <div className="text-center text-white/40 text-sm">
              <p>© 2024 GolSystem</p>
              <p className="text-xs mt-1">Sistema Deportivo Premium</p>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

export default Sidebar
