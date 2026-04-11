import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Plus, Search, Filter, Calendar, Eye, Edit, Trophy, Target, Clock } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Table from '../../components/ui/Table'

const PartidosList = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState(null)

  const matches = [
    { 
      id: 1, 
      home: 'FC Elite', 
      away: 'Real FC', 
      score: '2-1', 
      date: '2024-03-15',
      time: '15:00',
      tournament: 'Copa Elite 2024',
      phase: 'Fase de Grupos',
      status: 'finalizado',
      stadium: 'Estadio El Campín',
      goals: [
        { team: 'FC Elite', player: 'Carlos Rodríguez', minute: 23 },
        { team: 'FC Elite', player: 'Diego Martínez', minute: 67 },
        { team: 'Real FC', player: 'Juan García', minute: 45 }
      ]
    },
    { 
      id: 2, 
      home: 'Atlético Junior', 
      away: 'Deportivo Cali', 
      score: '0-0', 
      date: '2024-03-16',
      time: '17:00',
      tournament: 'Copa Elite 2024',
      phase: 'Fase de Grupos',
      status: 'en-juego',
      stadium: 'Estadio Metropolitano',
      goals: [],
      minute: 35
    },
    { 
      id: 3, 
      home: 'Millonarios', 
      away: 'Nacional', 
      score: '3-2', 
      date: '2024-03-17',
      time: '19:00',
      tournament: 'Liga Juvenil',
      phase: 'Final',
      status: 'programado',
      stadium: 'Estadio Atanasio Girardot',
      goals: []
    },
    { 
      id: 4, 
      home: 'Real FC', 
      away: 'Atlético Junior', 
      score: '1-2', 
      date: '2024-03-10',
      time: '16:00',
      tournament: 'Copa Elite 2024',
      phase: 'Fase de Grupos',
      status: 'finalizado',
      stadium: 'Estadio Roberto Meléndez',
      goals: [
        { team: 'Real FC', player: 'Pedro López', minute: 30 },
        { team: 'Atlético Junior', player: 'Luis Hernández', minute: 55 },
        { team: 'Atlético Junior', player: 'Miguel Ángel', minute: 78 }
      ]
    }
  ]

  const filteredMatches = matches.filter(match =>
    match.home.toLowerCase().includes(searchTerm.toLowerCase()) ||
    match.away.toLowerCase().includes(searchTerm.toLowerCase()) ||
    match.tournament.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const columns = [
    {
      key: 'match',
      title: 'Partido',
      render: (value, row) => (
        <div className="flex items-center space-x-3">
          <div className="text-right">
            <p className="font-medium text-white text-sm">{row.home}</p>
          </div>
          <div className="px-3">
            <p className={`font-bold text-lg ${
              row.status === 'en-juego' ? 'text-neon-green animate-pulse' : 'text-white'
            }`}>
              {row.score}
            </p>
          </div>
          <div className="text-left">
            <p className="font-medium text-white text-sm">{row.away}</p>
          </div>
        </div>
      )
    },
    {
      key: 'tournament',
      title: 'Torneo',
      render: (value, row) => (
        <div>
          <p className="font-medium text-white text-sm">{value}</p>
          <p className="text-xs text-white/60">{row.phase}</p>
        </div>
      )
    },
    {
      key: 'datetime',
      title: 'Fecha y Hora',
      render: (value, row) => (
        <div>
          <p className="font-medium text-white text-sm">{row.date}</p>
          <p className="text-xs text-white/60">{row.time}</p>
        </div>
      )
    },
    {
      key: 'stadium',
      title: 'Estadio',
      render: (value) => (
        <p className="text-white/80 text-sm">{value}</p>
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
      onClick: (match) => {
        window.location.href = `/partidos/${match.id}`
      }
    },
    {
      icon: Edit,
      label: 'Editar',
      onClick: (match) => {
        console.log('Editar partido:', match)
      }
    }
  ]

  const handleDeleteMatch = () => {
    console.log('Eliminando partido:', selectedMatch)
    setShowDeleteModal(false)
    setSelectedMatch(null)
  }

  const stats = [
    { title: 'Total Partidos', value: '4', color: 'from-neon-green to-green-500' },
    { title: 'En Juego', value: '1', color: 'from-yellow-500 to-orange-500' },
    { title: 'Finalizados', value: '2', color: 'from-electric-blue to-blue-500' },
    { title: 'Programados', value: '1', color: 'from-purple-500 to-pink-500' }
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
          <h1 className="text-3xl font-bold text-white mb-2">Partidos</h1>
          <p className="text-white/60">Gestiona todos los partidos del sistema</p>
        </div>
        
        <Button icon={Plus}>
          Crear Partido
        </Button>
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
                <Calendar className="w-6 h-6 text-white" />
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
                placeholder="Buscar partidos..."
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

      {/* Live Match */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {matches.filter(m => m.status === 'en-juego').map((match) => (
          <Card key={match.id} className="animate-glow border-2 border-neon-green/20">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse"></div>
                  <Badge variant="neon">EN VIVO</Badge>
                  <span className="text-white/60 text-sm">Minuto {match.minute}'</span>
                </div>
                <Link to={`/partidos/${match.id}`}>
                  <Button variant="outline" size="sm" icon={Eye}>
                    Ver en Vivo
                  </Button>
                </Link>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-right flex-1">
                  <p className="font-bold text-white text-lg">{match.home}</p>
                </div>
                <div className="px-6">
                  <p className="font-bold text-3xl text-neon-green">{match.score}</p>
                </div>
                <div className="text-left flex-1">
                  <p className="font-bold text-white text-lg">{match.away}</p>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-white/60 text-sm">{match.tournament}</span>
                <span className="text-white/60 text-sm">{match.stadium}</span>
              </div>
            </div>
          </Card>
        ))}
      </motion.div>

      {/* Matches Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Lista de Partidos</Card.Title>
            <Card.Description>Todos los partidos registrados en el sistema</Card.Description>
          </Card.Header>
          
          <Card.Content>
            <Table
              columns={columns}
              data={filteredMatches}
              actions={actions}
            />
          </Card.Content>
        </Card>
      </motion.div>

      {/* Recent Results */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Resultados Recientes</Card.Title>
            <Card.Description>Últimos partidos finalizados</Card.Description>
          </Card.Header>
          
          <Card.Content>
            <div className="space-y-3">
              {matches
                .filter(m => m.status === 'finalizado')
                .slice(0, 3)
                .map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-medium text-white text-sm">{match.home}</p>
                      </div>
                      <div className="px-3">
                        <p className="font-bold text-lg text-white">{match.score}</p>
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-white text-sm">{match.away}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-xs text-white/60">{match.date}</p>
                        <p className="text-xs text-white/40">{match.tournament}</p>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        {match.goals.slice(0, 2).map((goal, index) => (
                          <div key={index} className="text-xs text-white/60">
                            {goal.player} ({goal.minute}')
                          </div>
                        ))}
                        {match.goals.length > 2 && (
                          <span className="text-xs text-white/40">+{match.goals.length - 2}</span>
                        )}
                      </div>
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
        title="Eliminar Partido"
        size="sm"
      >
        <Modal.Body>
          <div className="space-y-4">
            <p className="text-white/80">
              ¿Estás seguro que deseas eliminar el partido <strong>{selectedMatch?.home} vs {selectedMatch?.away}</strong>?
            </p>
            <p className="text-sm text-red-400">
              Esta acción no se puede deshacer y se eliminarán todos los datos asociados (goles, tarjetas, estadísticas).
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
            onClick={handleDeleteMatch}
          >
            Eliminar Partido
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

const StatusBadge = ({ status }) => {
  const statusConfig = {
    'en-juego': { variant: 'neon', label: 'En Juego' },
    'finalizado': { variant: 'info', label: 'Finalizado' },
    'programado': { variant: 'warning', label: 'Programado' },
    'suspendido': { variant: 'danger', label: 'Suspendido' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  )
}

export default PartidosList
