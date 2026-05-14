import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Settings,
  Server,
  Database,
  Activity,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Info,
  Clock,
  Shield,
  Zap,
  FileJson,
  Globe,
  HardDrive,
  Cpu
} from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import api from '../../services/api'

const AdminDashboard = () => {
  const [systemStatus, setSystemStatus] = useState({
    backend: 'unknown',
    database: 'unknown',
    apiLatency: null,
    lastChecked: null
  })
  const [loading, setLoading] = useState(false)
  const [appInfo] = useState({
    version: '2.0.0',
    frontend: 'React 18 + Vite',
    backend: 'Spring Boot 3.2',
    database: 'MySQL 8.0',
    environment: import.meta.env.MODE || 'development'
  })

  const checkSystemStatus = async () => {
    setLoading(true)
    const startTime = Date.now()

    try {
      // Verificar conexión con el backend
      const response = await api.get('/health', { timeout: 5000 })
      const latency = Date.now() - startTime

      setSystemStatus({
        backend: 'online',
        database: response.data?.database || 'unknown',
        apiLatency: latency,
        lastChecked: new Date().toLocaleString()
      })
    } catch (error) {
      setSystemStatus(prev => ({
        ...prev,
        backend: 'offline',
        database: 'unknown',
        apiLatency: null,
        lastChecked: new Date().toLocaleString()
      }))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkSystemStatus()
    // Verificar estado cada 30 segundos
    const interval = setInterval(checkSystemStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const statusCards = [
    {
      title: 'Backend API',
      status: systemStatus.backend,
      icon: Server,
      color: systemStatus.backend === 'online' ? 'text-green-400' : 'text-red-400',
      bgColor: systemStatus.backend === 'online' ? 'bg-green-500/20' : 'bg-red-500/20',
      details: systemStatus.backend === 'online' ? 'Conectado' : 'Desconectado'
    },
    {
      title: 'Base de Datos',
      status: systemStatus.database,
      icon: Database,
      color: systemStatus.database === 'connected' ? 'text-green-400' : 'text-yellow-400',
      bgColor: systemStatus.database === 'connected' ? 'bg-green-500/20' : 'bg-yellow-500/20',
      details: systemStatus.database === 'connected' ? 'Conectada' : 'Estado desconocido'
    },
    {
      title: 'Latencia API',
      status: systemStatus.apiLatency ? `${systemStatus.apiLatency}ms` : 'N/A',
      icon: Zap,
      color: systemStatus.apiLatency && systemStatus.apiLatency < 100 ? 'text-green-400' :
             systemStatus.apiLatency && systemStatus.apiLatency < 300 ? 'text-yellow-400' : 'text-red-400',
      bgColor: 'bg-blue-500/20',
      details: systemStatus.apiLatency ? 'Respuesta normal' : 'Sin conexión'
    }
  ]

  const appStats = [
    { label: 'Versión', value: appInfo.version, icon: Info },
    { label: 'Frontend', value: appInfo.frontend, icon: Globe },
    { label: 'Backend', value: appInfo.backend, icon: Server },
    { label: 'Base de Datos', value: appInfo.database, icon: HardDrive },
    { label: 'Entorno', value: appInfo.environment, icon: Shield },
    { label: 'Última verificación', value: systemStatus.lastChecked || 'Nunca', icon: Clock }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Settings className="w-8 h-8" />
            Administración
          </h1>
          <p className="text-white/60">Estado del sistema y configuración</p>
        </div>

        <Button
          variant="outline"
          icon={RefreshCw}
          onClick={checkSystemStatus}
          loading={loading}
          className="animate-glow"
        >
          Verificar Estado
        </Button>
      </motion.div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statusCards.map((card, index) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full">
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 ${card.bgColor} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${card.color}`} />
                  </div>
                  <Badge
                    variant={card.status === 'online' || card.status === 'connected' ? 'success' :
                            card.status === 'offline' ? 'error' : 'warning'}
                  >
                    {typeof card.status === 'string' && (card.status === 'online' || card.status === 'connected')
                      ? 'Activo'
                      : card.status === 'offline'
                        ? 'Inactivo'
                        : card.status}
                  </Badge>
                </div>

                <div className="mt-4">
                  <h3 className="text-lg font-bold text-white">{card.title}</h3>
                  <p className="text-white/60 text-sm mt-1">{card.details}</p>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Application Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <Card.Header>
            <Card.Title className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Información del Sistema
            </Card.Title>
            <Card.Description>
              Detalles técnicos de la aplicación
            </Card.Description>
          </Card.Header>

          <Card.Content>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {appStats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg"
                  >
                    <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white/60" />
                    </div>
                    <div>
                      <p className="text-white/60 text-sm">{stat.label}</p>
                      <p className="font-medium text-white">{stat.value}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card.Content>
        </Card>
      </motion.div>

      {/* API Configuration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <Card.Header>
            <Card.Title className="flex items-center gap-2">
              <FileJson className="w-5 h-5" />
              Configuración API
            </Card.Title>
            <Card.Description>
              Endpoints y conexión con el backend
            </Card.Description>
          </Card.Header>

          <Card.Content>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Globe className="w-5 h-5 text-white/60" />
                  <div>
                    <p className="font-medium text-white">URL Base API</p>
                    <p className="text-white/60 text-sm">{import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}</p>
                  </div>
                </div>
                <Badge variant="outline">REST</Badge>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Cpu className="w-5 h-5 text-white/60" />
                  <div>
                    <p className="font-medium text-white">Timeout</p>
                    <p className="text-white/60 text-sm">5000ms (5 segundos)</p>
                  </div>
                </div>
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>

              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-white/60" />
                  <div>
                    <p className="font-medium text-white">Autenticación</p>
                    <p className="text-white/60 text-sm">Sin autenticación (Modo desarrollo)</p>
                  </div>
                </div>
                <AlertCircle className="w-5 h-5 text-yellow-400" />
              </div>
            </div>
          </Card.Content>
        </Card>
      </motion.div>
      {/* Simulation Tools */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="border-neon-green/30 bg-neon-green/5">
          <Card.Header>
            <Card.Title className="flex items-center gap-2 text-neon-green">
              <Zap className="w-5 h-5" />
              Simulación Maestra (Arquitectura)
            </Card.Title>
            <Card.Description className="text-neon-green/60">
              Genera automáticamente un ecosistema completo: 3 torneos, múltiples equipos, jugadores y cientos de resultados simulados.
            </Card.Description>
          </Card.Header>

          <Card.Content>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1 space-y-2">
                <p className="text-white/80 text-sm">
                  Esta herramienta borrará (lógicamente) o acumulará datos para crear un escenario real de:
                </p>
                <ul className="text-white/60 text-xs list-disc list-inside space-y-1">
                  <li>Liga Profesional con 10 equipos y tabla de posiciones activa.</li>
                  <li>Torneo Juvenil finalizado con campeón histórico registrado.</li>
                  <li>Inyección masiva de eventos (goles) para probar los récords históricos.</li>
                </ul>
              </div>

              <div className="w-full md:w-auto">
                <Button
                  variant="primary"
                  icon={Zap}
                  size="lg"
                  className="w-full md:w-auto animate-pulse"
                  onClick={async () => {
                    if (window.confirm('¿Estás seguro de iniciar la simulación completa? Se crearán múltiples entidades en la base de datos.')) {
                      try {
                        const { simulationService } = await import('../../services/simulationService');
                        await simulationService.runMasterSimulation((msg) => {
                          // Podrías usar un toast aquí
                          console.log(msg);
                        });
                        alert('Simulación completada con éxito. Revisa el listado de Torneos e Históricos.');
                        window.location.reload();
                      } catch (err) {
                        alert('Error en la simulación: ' + err.message);
                      }
                    }
                  }}
                >
                  Ejecutar Simulación Maestra
                </Button>
              </div>
            </div>
          </Card.Content>
        </Card>
      </motion.div>
    </div>
  )
}

export default AdminDashboard
