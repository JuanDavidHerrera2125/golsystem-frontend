import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, Trophy, Users, Calendar, Eye, Edit, Trash2 } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'

const TorneosList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTournament, setSelectedTournament] = useState(null)

  const tournaments = [
    { 
      id: 1, 
      name: 'Copa Elite 2024', 
      category: 'Fútbol 11', 
      teams: 8, 
      minPlayers: 11, 
      maxPlayers: 16,
      status: 'active',
      startDate: '2024-03-15',
      endDate: '2024-05-20',
      currentPhase: 'Fase de Grupos'
    },
    { 
      id: 2, 
      name: 'Liga Juvenil', 
      category: 'Fútbol 7', 
      teams: 12, 
      minPlayers: 7, 
      maxPlayers: 10,
      status: 'active',
      startDate: '2024-04-01',
      endDate: '2024-06-15',
      currentPhase: 'Liguilla Final'
    },
    { 
      id: 3, 
      name: 'Torneo Rápido', 
      category: 'Futsal', 
      teams: 6, 
      minPlayers: 5, 
      maxPlayers: 7,
      status: 'pending',
      startDate: '2024-04-20',
      endDate: '2024-04-25',
      currentPhase: 'No iniciado'
    },
    { 
      id: 4, 
      name: 'Copa Masters', 
      category: 'Fútbol 11', 
      teams: 16, 
      minPlayers: 11, 
      maxPlayers: 18,
      status: 'completed',
      startDate: '2024-01-10',
      endDate: '2024-03-10',
      currentPhase: 'Finalizado'
    }
  ]

  const filteredTournaments = tournaments.filter(tournament =>
    tournament.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tournament.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const columns = [
    {
      key: 'name',
      title: 'Nombre',
      render: (value, row) => (
        <div>
          <p className="font-medium text-white">{value}</p>
          <p className="text-sm text-white/60">{row.category}</p>
        </div>
      )
    },
    {
      key: 'teams',
      title: 'Equipos',
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4 text-white/40" />
          <span>{value}</span>
        </div>
      )
    },
    {
      key: 'players',
      title: 'Jugadores',
      render: (value, row) => (
        <div>
          <p className="text-sm">{row.minPlayers}-{row.maxPlayers}</p>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Estado',
      render: (value) => <StatusBadge status={value} />
    },
    {
      key: 'currentPhase',
      title: 'Fase Actual',
      render: (value) => (
        <span className="text-sm text-white/80">{value}</span>
      )
    }
  ]

  const actions = [
    {
      icon: Eye,
      label: 'Ver detalles',
      onClick: (tournament) => {
        window.location.href = `/torneos/${tournament.id}`
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (tournament) => {
        console.log('Editar torneo:', tournament)
      }
    },
    {
      icon: Trash2,
      label: 'Eliminar',
      variant: 'danger',
      onClick: (tournament) => {
        setSelectedTournament(tournament)
        setShowDeleteModal(true)
      }
    }
  ]

  const handleDeleteTournament = () => {
    console.log('Eliminando torneo:', selectedTournament)
    setShowDeleteModal(false)
    setSelectedTournament(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Torneos</h1>
          <p className="text-white/60">Gestiona todos los torneos del sistema</p>
        </div>
        
        <Link to="/torneos/crear">
          <Button icon={Plus}>
            Crear Torneo
          </Button>
        </Link>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Buscar torneos..."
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { title: 'Activos', value: '2', color: 'from-neon-green to-green-500' },
          { title: 'Pendientes', value: '1', color: 'from-yellow-500 to-orange-500' },
          { title: 'Finalizados', value: '1', color: 'from-electric-blue to-blue-500' },
          { title: 'Total', value: '4', color: 'from-purple-500 to-pink-500' }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            <Card>
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
              <p className="text-white/60 text-sm">{stat.title}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Tournaments Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Lista de Torneos</Card.Title>
            <Card.Description>Todos los torneos registrados en el sistema</Card.Description>
          </Card.Header>
          
          <Card.Content>
            <Table
              columns={columns}
              data={filteredTournaments}
              actions={actions}
            />
          </Card.Content>
        </Card>
      </motion.div>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Eliminar Torneo"
        size="sm"
      >
        <Modal.Body>
          <div className="space-y-4">
            <p className="text-white/80">
              ¿Estás seguro que deseas eliminar el torneo <strong>{selectedTournament?.name}</strong>?
            </p>
            <p className="text-sm text-red-400">
              Esta acción no se puede deshacer y se eliminarán todos los datos asociados (equipos, partidos, estadísticas).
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
            onClick={handleDeleteTournament}
          >
            Eliminar Torneo
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    pending: { variant: 'warning', label: 'Pendiente' },
    completed: { variant: 'info', label: 'Finalizado' },
    cancelled: { variant: 'danger', label: 'Cancelado' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default TorneosList
