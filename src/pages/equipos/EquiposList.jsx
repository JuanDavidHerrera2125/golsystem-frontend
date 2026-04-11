import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, Users, Eye, Edit, Trash2, Trophy } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'

const EquiposList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState(null)

  const teams = [
    { 
      id: 1, 
      name: 'FC Elite', 
      captain: 'Carlos Rodríguez', 
      players: 14, 
      maxPlayers: 16,
      city: 'Bogotá',
      founded: '2020',
      status: 'active',
      tournaments: 2,
      wins: 8,
      losses: 2,
      draws: 0
    },
    { 
      id: 2, 
      name: 'Real FC', 
      captain: 'Diego Martínez', 
      players: 15, 
      maxPlayers: 16,
      city: 'Medellín',
      founded: '2019',
      status: 'active',
      tournaments: 3,
      wins: 6,
      losses: 4,
      draws: 2
    },
    { 
      id: 3, 
      name: 'Atlético Junior', 
      captain: 'Juan García', 
      players: 13, 
      maxPlayers: 16,
      city: 'Barranquilla',
      founded: '2021',
      status: 'active',
      tournaments: 1,
      wins: 4,
      losses: 3,
      draws: 1
    },
    { 
      id: 4, 
      name: 'Deportivo Cali', 
      captain: 'Pedro López', 
      players: 16, 
      maxPlayers: 16,
      city: 'Cali',
      founded: '2018',
      status: 'inactive',
      tournaments: 2,
      wins: 3,
      losses: 5,
      draws: 2
    }
  ]

  const filteredTeams = teams.filter(team =>
    team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.captain.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.city.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const columns = [
    {
      key: 'name',
      title: 'Nombre',
      render: (value, row) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-neon-green to-green-500 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-medium text-white">{value}</p>
            <p className="text-sm text-white/60">{row.city}</p>
          </div>
        </div>
      )
    },
    {
      key: 'captain',
      title: 'Capitán',
      render: (value) => (
        <div>
          <p className="font-medium text-white">{value}</p>
        </div>
      )
    },
    {
      key: 'players',
      title: 'Jugadores',
      render: (value, row) => (
        <div>
          <p className="font-medium text-white">{value}/{row.maxPlayers}</p>
          <div className="w-full bg-white/10 rounded-full h-1.5 mt-1">
            <div 
              className="bg-neon-green h-1.5 rounded-full" 
              style={{ width: `${(value / row.maxPlayers) * 100}%` }}
            ></div>
          </div>
        </div>
      )
    },
    {
      key: 'record',
      title: 'Récord',
      render: (value, row) => (
        <div className="text-sm">
          <p className="text-green-400">{row.wins}V</p>
          <p className="text-yellow-400">{row.draws}E</p>
          <p className="text-red-400">{row.losses}D</p>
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
      onClick: (team) => {
        window.location.href = `/equipos/${team.id}`
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (team) => {
        console.log('Editar equipo:', team)
      }
    },
    {
      icon: Trash2,
      label: 'Eliminar',
      variant: 'danger',
      onClick: (team) => {
        setSelectedTeam(team)
        setShowDeleteModal(true)
      }
    }
  ]

  const handleDeleteTeam = () => {
    console.log('Eliminando equipo:', selectedTeam)
    setShowDeleteModal(false)
    setSelectedTeam(null)
  }

  const stats = [
    { title: 'Equipos Activos', value: '3', color: 'from-neon-green to-green-500' },
    { title: 'Total Jugadores', value: '58', color: 'from-electric-blue to-blue-500' },
    { title: 'Ciudades', value: '4', color: 'from-purple-500 to-pink-500' },
    { title: 'Torneos Activos', value: '2', color: 'from-yellow-500 to-orange-500' }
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
          <h1 className="text-3xl font-bold text-white mb-2">Equipos</h1>
          <p className="text-white/60">Gestiona todos los equipos del sistema</p>
        </div>
        
        <Link to="/equipos/crear">
          <Button icon={Plus}>
            Crear Equipo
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
                <Users className="w-6 h-6 text-white" />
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
                placeholder="Buscar equipos..."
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

      {/* Teams Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Lista de Equipos</Card.Title>
            <Card.Description>Todos los equipos registrados en el sistema</Card.Description>
          </Card.Header>
          
          <Card.Content>
            <Table
              columns={columns}
              data={filteredTeams}
              actions={actions}
            />
          </Card.Content>
        </Card>
      </motion.div>

      {/* Top Teams */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Mejores Equipos</Card.Title>
            <Card.Description>Basado en rendimiento general</Card.Description>
          </Card.Header>
          
          <Card.Content>
            <div className="space-y-3">
              {teams
                .sort((a, b) => b.wins - a.wins)
                .slice(0, 3)
                .map((team, index) => (
                  <div key={team.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        index === 1 ? 'bg-gray-400/20 text-gray-400' :
                        'bg-orange-600/20 text-orange-400'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{team.name}</h4>
                        <p className="text-sm text-white/60">{team.wins} victorias</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm font-medium text-white">{team.wins * 3 + team.draws} pts</span>
                    </div>
                  </div>
                ))}
            </div>
          </Card.Content>
        </Card>
      </motion.div>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Eliminar Equipo"
        size="sm"
      >
        <Modal.Body>
          <div className="space-y-4">
            <p className="text-white/80">
              ¿Estás seguro que deseas eliminar el equipo <strong>{selectedTeam?.name}</strong>?
            </p>
            <p className="text-sm text-red-400">
              Esta acción no se puede deshacer y se eliminarán todos los datos asociados (jugadores, historial de partidos, estadísticas).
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
            onClick={handleDeleteTeam}
          >
            Eliminar Equipo
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    inactive: { variant: 'default', label: 'Inactivo' },
    suspended: { variant: 'danger', label: 'Suspendido' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default EquiposList
