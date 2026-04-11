import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, User, Eye, Edit, Trash2, Trophy, Target } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'

const JugadoresList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState(null)

  const players = [
    { 
      id: 1, 
      name: 'Carlos Rodríguez', 
      position: 'Delantero', 
      number: 10, 
      age: 25, 
      team: 'FC Elite',
      goals: 12, 
      assists: 5,
      matches: 15,
      yellowCards: 2,
      redCards: 0,
      status: 'active'
    },
    { 
      id: 2, 
      name: 'Diego Martínez', 
      position: 'Centrocampista', 
      number: 8, 
      age: 28, 
      team: 'Real FC',
      goals: 5, 
      assists: 8,
      matches: 18,
      yellowCards: 4,
      redCards: 1,
      status: 'active'
    },
    { 
      id: 3, 
      name: 'Juan García', 
      position: 'Defensa', 
      number: 4, 
      age: 30, 
      team: 'Atlético Junior',
      goals: 2, 
      assists: 3,
      matches: 20,
      yellowCards: 6,
      redCards: 0,
      status: 'active'
    },
    { 
      id: 4, 
      name: 'Pedro López', 
      position: 'Portero', 
      number: 1, 
      age: 32, 
      team: 'Deportivo Cali',
      goals: 0, 
      assists: 0,
      matches: 16,
      yellowCards: 1,
      redCards: 0,
      status: 'injured'
    },
    { 
      id: 5, 
      name: 'Luis Hernández', 
      position: 'Defensa', 
      number: 2, 
      age: 27, 
      team: 'FC Elite',
      goals: 1, 
      assists: 2,
      matches: 14,
      yellowCards: 3,
      redCards: 0,
      status: 'active'
    }
  ]

  const filteredPlayers = players.filter(player =>
    player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.team.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const columns = [
    {
      key: 'name',
      title: 'Jugador',
      render: (value, row) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">{row.number}</span>
          </div>
          <div>
            <p className="font-medium text-white">{value}</p>
            <p className="text-sm text-white/60">{row.position} · {row.age} años</p>
          </div>
        </div>
      )
    },
    {
      key: 'team',
      title: 'Equipo',
      render: (value) => (
        <div>
          <p className="font-medium text-white">{value}</p>
        </div>
      )
    },
    {
      key: 'stats',
      title: 'Estadísticas',
      render: (value, row) => (
        <div className="text-sm space-y-1">
          <div className="flex items-center space-x-2">
            <Target className="w-3 h-3 text-neon-green" />
            <span className="text-white/80">{row.goals} goles</span>
          </div>
          <div className="flex items-center space-x-2">
            <Trophy className="w-3 h-3 text-electric-blue" />
            <span className="text-white/80">{row.assists} asist.</span>
          </div>
        </div>
      )
    },
    {
      key: 'matches',
      title: 'Partidos',
      render: (value) => (
        <div className="text-sm">
          <p className="font-medium text-white">{value}</p>
          <div className="flex space-x-1 mt-1">
            <span className="text-xs px-1.5 py-0.5 bg-yellow-500/20 text-yellow-400 rounded">{row.yellowCards}A</span>
            <span className="text-xs px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded">{row.redCards}R</span>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Estado',
      render: (value) => <StatusBadge status={value} />
    }
  ]

  const actions = [
    {
      icon: Eye,
      label: 'Ver detalles',
      onClick: (player) => {
        window.location.href = `/jugadores/${player.id}`
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (player) => {
        console.log('Editar jugador:', player)
      }
    },
    {
      icon: Trash2,
      label: 'Eliminar',
      variant: 'danger',
      onClick: (player) => {
        setSelectedPlayer(player)
        setShowDeleteModal(true)
      }
    }
  ]

  const handleDeletePlayer = () => {
    console.log('Eliminando jugador:', selectedPlayer)
    setShowDeleteModal(false)
    setSelectedPlayer(null)
  }

  const stats = [
    { title: 'Total Jugadores', value: '5', color: 'from-neon-green to-green-500' },
    { title: 'Activos', value: '4', color: 'from-electric-blue to-blue-500' },
    { title: 'Goles Totales', value: '20', color: 'from-yellow-500 to-orange-500' },
    { title: 'Promedio Edad', value: '28', color: 'from-purple-500 to-pink-500' }
  ]

  const topScorers = players
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Jugadores</h1>
          <p className="text-white/60">Gestiona todos los jugadores del sistema</p>
        </div>
        
        <Link to="/jugadores/crear">
          <Button icon={Plus}>
            Crear Jugador
          </Button>
        </Link>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                <User className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-white/60 text-sm">{stat.title}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Buscar jugadores..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={Search}
              />
            </div>
            <Button variant="outline" icon={Filter}>
              Filtros
            </Button>
          </div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Players Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card>
            <Card.Header>
              <Card.Title>Lista de Jugadores</Card.Title>
              <Card.Description>Todos los jugadores registrados en el sistema</Card.Description>
            </Card.Header>
            
            <Card.Content>
              <Table
                columns={columns}
                data={filteredPlayers}
                actions={actions}
              />
            </Card.Content>
          </Card>
        </motion.div>

        {/* Top Scorers */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <Card.Header>
              <Card.Title>Goleadores</Card.Title>
              <Card.Description>Mejores anotadores</Card.Description>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                {topScorers.map((player, index) => (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        index === 1 ? 'bg-gray-400/20 text-gray-400' :
                        'bg-orange-600/20 text-orange-400'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{player.name}</h4>
                        <p className="text-sm text-white/60">{player.team}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-neon-green">{player.goals}</p>
                      <p className="text-xs text-white/60">goles</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card.Content>
          </Card>

          {/* Stats by Position */}
          <Card className="mt-6">
            <Card.Header>
              <Card.Title>Por Posición</Card.Title>
            </Card.Header>
            
            <Card.Content>
              <div className="space-y-3">
                {[
                  { position: 'Delantero', count: 2, color: 'from-neon-green to-green-500' },
                  { position: 'Centrocampista', count: 2, color: 'from-electric-blue to-blue-500' },
                  { position: 'Defensa', count: 2, color: 'from-purple-500 to-pink-500' },
                  { position: 'Portero', count: 1, color: 'from-yellow-500 to-orange-500' }
                ].map((pos) => (
                  <div key={pos.position} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 bg-gradient-to-br ${pos.color} rounded-lg flex items-center justify-center`}>
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white/80">{pos.position}</span>
                    </div>
                    <span className="font-medium text-white">{pos.count}</span>
                  </div>
                ))}
              </div>
            </Card.Content>
          </Card>
        </motion.div>
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Eliminar Jugador"
        size="sm"
      >
        <Modal.Body>
          <div className="space-y-4">
            <p className="text-white/80">
              ¿Estás seguro que deseas eliminar al jugador <strong>{selectedPlayer?.name}</strong>?
            </p>
            <p className="text-sm text-red-400">
              Esta acción no se puede deshacer y se eliminarán todas las estadísticas asociadas.
            </p>
          </div>
        </Modal.Body>
        
        <Modal.Footer>
          <Button
            variant="ghost"
            onClick={() => setShowDeleteModal(false)}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={handleDeletePlayer}
          >
            Eliminar Jugador
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    injured: { variant: 'warning', label: 'Lesionado' },
    suspended: { variant: 'danger', label: 'Suspendido' },
    inactive: { variant: 'default', label: 'Inactivo' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default JugadoresList
