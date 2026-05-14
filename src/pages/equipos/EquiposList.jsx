import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, Filter, Users, Eye, Edit, Trash2, Trophy, AlertCircle } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'
import { teamService } from '../../services/teamService'

const EquiposList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    loadTeams()
  }, [])

  const loadTeams = async () => {
    try {
      setLoading(true)
      const data = await teamService.getAll()
      setTeams(data)
      setError('')
    } catch (error) {
      console.error('Error loading teams:', error)
      setError('Error al cargar los equipos')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTeam = async () => {
    try {
      await teamService.delete(selectedTeam.id)
      await loadTeams()
      setShowDeleteModal(false)
      setSelectedTeam(null)
    } catch (error) {
      console.error('Error deleting team:', error)
      setError('Error al eliminar el equipo')
    }
  }

  const filteredTeams = teams.filter(team =>
    team.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.codigoEquipo?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const columns = [
    {
      key: 'nombre',
      title: 'Nombre',
      render: (value, row) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-neon-green to-green-500 rounded-lg flex items-center justify-center overflow-hidden">
            {row.logoUrl ? (
              <img src={row.logoUrl} alt={value} className="w-full h-full object-cover" />
            ) : (
              <Users className="w-5 h-5 text-white" />
            )}
          </div>
          <div>
            <p className="font-medium text-white">{value}</p>
            <p className="text-sm text-white/60">{row.codigoEquipo}</p>
          </div>
        </div>
      )
    },
    {
      key: 'activo',
      title: 'Estado',
      render: (value) => <StatusBadge status={value ? 'active' : 'inactive'} />
    }
  ]

  const actions = [
    {
      icon: Eye,
      label: 'Ver detalles',
      onClick: (team) => {
        navigate(`/equipos/${team.id}`)
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (team) => {
        navigate(`/equipos/editar/${team.id}`)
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

  const stats = [
    {
      title: 'Equipos Activos',
      value: teams.filter(t => t.activo === true).length.toString(),
      color: 'from-neon-green to-green-500'
    },
    {
      title: 'Equipos Inactivos',
      value: teams.filter(t => t.activo === false).length.toString(),
      color: 'from-gray-500 to-gray-600'
    },
    {
      title: 'Con Logo',
      value: teams.filter(t => t.logoUrl).length.toString(),
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Equipos Totales',
      value: teams.length.toString(),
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
          <h1 className="text-3xl font-bold text-white mb-2">Equipos</h1>
          <p className="text-white/60">Gestiona todos los equipos del sistema</p>
        </div>
        
        <Link to="/equipos/crear">
          <Button icon={Plus}>
            Crear Equipo
          </Button>
        </Link>
      </motion.div>

      {/* Error Message */}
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
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green"></div>
              </div>
            ) : (
              <Table
                columns={columns}
                data={filteredTeams}
                actions={actions}
              />
            )}
          </Card.Content>
        </Card>
      </motion.div>

      {/* Recent Teams */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Equipos Recientes</Card.Title>
            <Card.Description>Últimos equipos registrados</Card.Description>
          </Card.Header>

          <Card.Content>
            <div className="space-y-3">
              {teams
                .slice(0, 5)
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
                        <h4 className="font-medium text-white">{team.nombre}</h4>
                        <p className="text-sm text-white/60">{team.codigoEquipo}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={team.activo ? 'success' : 'default'}>
                        {team.activo ? 'Activo' : 'Inactivo'}
                      </Badge>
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
              ¿Estás seguro que deseas eliminar el equipo <strong>{selectedTeam?.nombre}</strong>?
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
    suspended: { variant: 'danger', label: 'Suspendido' },
    true: { variant: 'success', label: 'Activo' },
    false: { variant: 'default', label: 'Inactivo' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default EquiposList
