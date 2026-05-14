import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Database, Play, Trash2, RefreshCw, CheckCircle, AlertCircle, Trophy, Users, Target, Calendar } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { databaseSeeder } from '../../services/databaseSeeder'

const DatabaseManager = () => {
  const [status, setStatus] = useState({
    tournaments: 0,
    teams: 0,
    players: 0,
    matches: 0
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [operationInProgress, setOperationInProgress] = useState('')

  useEffect(() => {
    checkStatus()
  }, [])

  const checkStatus = async () => {
    try {
      setLoading(true)
      const dbStatus = await databaseSeeder.checkDatabaseStatus()
      setStatus({
        tournaments: dbStatus.tournaments,
        teams: dbStatus.teams,
        players: dbStatus.players,
        matches: dbStatus.matches
      })
      setError('')
    } catch (error) {
      console.error('Error checking database status:', error)
      setError('Error al verificar el estado de la base de datos')
    } finally {
      setLoading(false)
    }
  }

  const createTournament = async () => {
    try {
      setOperationInProgress('create')
      setSuccess('')
      setError('')
      
      const result = await databaseSeeder.createCompleteTournament()
      
      setSuccess(`¡Torneo "${result.tournament.nombre}" creado con éxito! 
        - ${result.teams.length} equipos
        - ${result.players.length} jugadores
        - ${result.matches.length} partidos programados`)
      
      await checkStatus()
    } catch (error) {
      console.error('Error creating tournament:', error)
      setError('Error al crear el torneo: ' + (error.response?.data?.message || error.message))
    } finally {
      setOperationInProgress('')
    }
  }

  const clearAllData = async () => {
    if (!window.confirm('¿Está seguro de que desea eliminar todos los datos? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      setOperationInProgress('clear')
      setSuccess('')
      setError('')
      
      await databaseSeeder.clearAllData()
      setSuccess('Todos los datos han sido eliminados correctamente')
      await checkStatus()
    } catch (error) {
      console.error('Error clearing data:', error)
      setError('Error al eliminar los datos: ' + (error.response?.data?.message || error.message))
    } finally {
      setOperationInProgress('')
    }
  }

  const statsCards = [
    { 
      title: 'Torneos', 
      value: status.tournaments.toString(), 
      icon: Trophy, 
      color: 'from-neon-green to-green-500'
    },
    { 
      title: 'Equipos', 
      value: status.teams.toString(), 
      icon: Users, 
      color: 'from-electric-blue to-blue-500'
    },
    { 
      title: 'Jugadores', 
      value: status.players.toString(), 
      icon: Target, 
      color: 'from-purple-500 to-pink-500'
    },
    { 
      title: 'Partidos', 
      value: status.matches.toString(), 
      icon: Calendar, 
      color: 'from-yellow-500 to-orange-500'
    }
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
            <Database className="w-8 h-8" />
            Gestor de Base de Datos
          </h1>
          <p className="text-white/60">Administra los datos de prueba para la aplicación</p>
        </div>
        
        <Button 
          icon={RefreshCw} 
          onClick={checkStatus}
          disabled={loading}
          className="animate-glow"
        >
          Actualizar Estado
        </Button>
      </motion.div>

      {/* Messages */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-red-500/50 bg-red-500/10">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-red-400">{error}</p>
            </div>
          </Card>
        </motion.div>
      )}

      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-green-500/50 bg-green-500/10">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <p className="text-green-400 whitespace-pre-line">{success}</p>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Registros
                  </Badge>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
                <p className="text-white/60 text-sm">{stat.title}</p>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Tournament */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <Play className="w-5 h-5" />
                Crear Torneo de Prueba
              </Card.Title>
              <Card.Description>
                Genera un torneo completo con equipos, jugadores y partidos
              </Card.Description>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                <div className="p-3 bg-white/5 rounded-lg">
                  <h4 className="font-medium text-white mb-2">El torneo incluirá:</h4>
                  <ul className="text-sm text-white/60 space-y-1">
                    <li>· 1 torneo (Copa Municipal 2024)</li>
                    <li>· 6 equipos con colores y nombres únicos</li>
                    <li>· 30 jugadores (5 por equipo)</li>
                    <li>· 15 partidos (todos contra todos)</li>
                    <li>· 6 resultados simulados</li>
                  </ul>
                </div>
              </div>
            </Card.Content>
            
            <Card.Footer>
              <Button 
                onClick={createTournament}
                disabled={operationInProgress === 'create' || loading}
                className="w-full"
                icon={Play}
              >
                {operationInProgress === 'create' ? 'Creando...' : 'Crear Torneo Completo'}
              </Button>
            </Card.Footer>
          </Card>
        </motion.div>

        {/* Clear Data */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                Limpiar Base de Datos
              </Card.Title>
              <Card.Description>
                Elimina todos los datos de la base de datos
              </Card.Description>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <h4 className="font-medium text-red-400 mb-2">¡Advertencia!</h4>
                  <ul className="text-sm text-red-300 space-y-1">
                    <li>· Esta acción eliminará permanentemente todos los datos</li>
                    <li>· Incluyendo torneos, equipos, jugadores y partidos</li>
                    <li>· No se puede deshacer esta operación</li>
                  </ul>
                </div>
              </div>
            </Card.Content>
            
            <Card.Footer>
              <Button 
                onClick={clearAllData}
                disabled={operationInProgress === 'clear' || loading}
                variant="destructive"
                className="w-full"
                icon={Trash2}
              >
                {operationInProgress === 'clear' ? 'Eliminando...' : 'Eliminar Todos los Datos'}
              </Button>
            </Card.Footer>
          </Card>
        </motion.div>
      </div>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Instrucciones de Uso</Card.Title>
            <Card.Description>
              Cómo utilizar el gestor de base de datos
            </Card.Description>
          </Card.Header>
          
          <Card.Content>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-white mb-3">Configuración Requerida</h4>
                <ul className="text-sm text-white/60 space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-neon-green mt-1">·</span>
                    <span>Backend Spring Boot corriendo en http://localhost:8080</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neon-green mt-1">·</span>
                    <span>Base de datos MySQL configurada (golsystemv)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neon-green mt-1">·</span>
                    <span>Tablas creadas automáticamente por Hibernate</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-white mb-3">Flujo de Trabajo</h4>
                <ul className="text-sm text-white/60 space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-electric-blue mt-1">1.</span>
                    <span>Verifica el estado actual de la base de datos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-electric-blue mt-1">2.</span>
                    <span>Usa "Crear Torneo de Prueba" para generar datos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-electric-blue mt-1">3.</span>
                    <span>Navega por la aplicación para ver los datos en acción</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-electric-blue mt-1">4.</span>
                    <span>Limpia los datos cuando sea necesario</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card.Content>
        </Card>
      </motion.div>
    </div>
  )
}

export default DatabaseManager
