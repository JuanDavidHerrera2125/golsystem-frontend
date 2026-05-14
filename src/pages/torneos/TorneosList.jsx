import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search, Filter, Trophy, Users, Calendar, Eye, Edit, Trash2, AlertCircle } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'
import { tournamentService } from '../../services/tournamentService'

const TorneosList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTournament, setSelectedTournament] = useState(null)
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [showFilters, setShowFilters] = useState(false)
  const navigate = useNavigate()

  const handleExportCSV = () => {
    const headers = ['ID', 'Nombre', 'Categoria', 'Estado', 'Fecha Creacion']
    const data = filteredTournaments.map(t => [
      t.id, 
      t.nombre, 
      t.categoria, 
      t.estado, 
      (t.fechaCreacion || t.createdAt) ? new Date(t.fechaCreacion || t.createdAt).toLocaleDateString() : 'N/A'
    ])
    
    const csvContent = [headers, ...data].map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `torneos_${new Date().toISOString().slice(0,10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  useEffect(() => {
    loadTournaments()
  }, [])

  const loadTournaments = async () => {
    try {
      setLoading(true)
      const data = await tournamentService.getAll()
      setTournaments(data)
      setError('')
    } catch (error) {
      console.error('Error loading tournaments:', error)
      setError('Error al cargar los torneos')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTournament = async () => {
    try {
      await tournamentService.delete(selectedTournament.id)
      await loadTournaments()
      setShowDeleteModal(false)
      setSelectedTournament(null)
    } catch (error) {
      console.error('Error deleting tournament:', error)
      setError('Error al eliminar el torneo')
    }
  }

  const filteredTournaments = tournaments.filter(tournament => {
    const matchesSearch = tournament.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tournament.categoria?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'ALL' || tournament.status === filterStatus || tournament.estado === filterStatus
    return matchesSearch && matchesStatus
  })

  const columns = [
    {
      key: 'nombre',
      title: 'Nombre',
      render: (value, row) => (
        <div>
          <p className="font-medium text-white">{value}</p>
          <p className="text-sm text-white/60">{row.categoria}</p>
        </div>
      )
    },
    {
      key: 'jugadores',
      title: 'Jugadores',
      render: (value, row) => (
        <div>
          <p className="text-sm">{row.minJugadores}-{row.maxJugadores}</p>
        </div>
      )
    },
    {
      key: 'estado',
      title: 'Estado',
      render: (value) => <StatusBadge status={value} />
    },
    {
      key: 'fechaCreacion',
      title: 'Fecha Creación',
      render: (value, row) => (
        <span className="text-sm text-white/80">
          {(value || row.createdAt) ? new Date(value || row.createdAt).toLocaleDateString() : 'N/A'}
        </span>
      )
    }
  ]

  const actions = [
    {
      icon: Eye,
      label: 'Ver detalles',
      onClick: (tournament) => {
        navigate(`/torneos/${tournament.id}`)
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (tournament) => {
        navigate(`/torneos/editar/${tournament.id}`)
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

      {/* Filter & Export Bar */}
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
            <div className="flex space-x-2">
              <Button 
                variant={showFilters ? 'primary' : 'outline'} 
                icon={Filter}
                onClick={() => setShowFilters(!showFilters)}
              >
                {showFilters ? 'Ocultar Filtros' : 'Filtros'}
              </Button>
              <Button variant="outline" onClick={handleExportCSV}>
                Exportar
              </Button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-2">
              <span className="text-xs text-white/40 w-full mb-1">Filtrar por estado:</span>
              {['ALL', 'CONFIGURACION', 'EN_CURSO', 'FINALIZADO'].map(status => (
                <Badge
                  key={status}
                  variant={filterStatus === status ? 'neon' : 'outline'}
                  className="cursor-pointer hover:bg-white/10"
                  onClick={() => setFilterStatus(status)}
                >
                  {status === 'ALL' ? 'Todos' : status}
                </Badge>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { 
            title: 'En Configuración', 
            value: tournaments.filter(t => t.estado === 'CONFIGURACION').length, 
            color: 'from-yellow-500 to-orange-500' 
          },
          { 
            title: 'En Curso', 
            value: tournaments.filter(t => t.estado === 'EN_CURSO').length, 
            color: 'from-neon-green to-green-500' 
          },
          { 
            title: 'Finalizados', 
            value: tournaments.filter(t => t.estado === 'FINALIZADO').length, 
            color: 'from-electric-blue to-blue-500' 
          },
          { 
            title: 'Total', 
            value: tournaments.length, 
            color: 'from-purple-500 to-pink-500' 
          }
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
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green"></div>
              </div>
            ) : (
              <Table
                columns={columns}
                data={filteredTournaments}
                actions={actions}
              />
            )}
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
    CONFIGURACION: { variant: 'warning', label: 'Configuración' },
    EN_CURSO: { variant: 'success', label: 'En Curso' },
    FINALIZADO: { variant: 'info', label: 'Finalizado' },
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
