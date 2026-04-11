import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Trophy, Users, Calendar, Target } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Input'
import Select from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'

const CrearTorneo = () => {
  const navigate = useNavigate()
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    minTeams: '',
    maxTeams: '',
    minPlayers: '',
    maxPlayers: '',
    startDate: '',
    endDate: '',
    rules: '',
    prize: ''
  })

  const [errors, setErrors] = useState({})

  const categories = [
    { value: 'football-11', label: 'Fútbol 11' },
    { value: 'football-7', label: 'Fútbol 7' },
    { value: 'futsal', label: 'Futsal' },
    { value: 'beach-soccer', label: 'Beach Soccer' }
  ]

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) newErrors.name = 'El nombre es obligatorio'
    if (!formData.category) newErrors.category = 'La categoría es obligatoria'
    if (!formData.minTeams || formData.minTeams < 2) newErrors.minTeams = 'Mínimo 2 equipos'
    if (!formData.maxTeams || formData.maxTeams < formData.minTeams) newErrors.maxTeams = 'Debe ser mayor o igual al mínimo'
    if (!formData.minPlayers || formData.minPlayers < 1) newErrors.minPlayers = 'Mínimo 1 jugador'
    if (!formData.maxPlayers || formData.maxPlayers < formData.minPlayers) newErrors.maxPlayers = 'Debe ser mayor o igual al mínimo'
    if (!formData.startDate) newErrors.startDate = 'La fecha de inicio es obligatoria'
    if (!formData.endDate) newErrors.endDate = 'La fecha de fin es obligatoria'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      console.log('Creando torneo:', formData)
      setShowSuccessModal(true)
    } catch (error) {
      console.error('Error al crear torneo:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false)
    navigate('/torneos')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-4"
      >
        <Button
          variant="ghost"
          icon={ArrowLeft}
          onClick={() => navigate('/torneos')}
        >
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Crear Nuevo Torneo</h1>
          <p className="text-white/60">Configura un nuevo torneo en el sistema</p>
        </div>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Information */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <Card.Header>
                  <Card.Title>Información Principal</Card.Title>
                  <Card.Description>Datos básicos del torneo</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <Input
                    label="Nombre del Torneo"
                    placeholder="Ej: Copa Elite 2024"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    error={errors.name}
                    icon={Trophy}
                  />
                  
                  <Textarea
                    label="Descripción"
                    placeholder="Describe el torneo, su historia, características especiales..."
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                  />
                  
                  <Select
                    label="Categoría"
                    options={categories}
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    error={errors.category}
                  />
                  
                  <Textarea
                    label="Reglas del Torneo"
                    placeholder="Especifica las reglas, formato de juego, puntos, etc."
                    value={formData.rules}
                    onChange={(e) => handleInputChange('rules', e.target.value)}
                    rows={4}
                  />
                </Card.Content>
              </Card>

              <Card>
                <Card.Header>
                  <Card.Title>Configuración de Equipos</Card.Title>
                  <Card.Description>Define los límites de equipos y jugadores</Card.Description>
                </Card.Header>
                
                <Card.Content>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Equipos Mínimos"
                      type="number"
                      placeholder="2"
                      value={formData.minTeams}
                      onChange={(e) => handleInputChange('minTeams', e.target.value)}
                      error={errors.minTeams}
                      icon={Users}
                    />
                    
                    <Input
                      label="Equipos Máximos"
                      type="number"
                      placeholder="16"
                      value={formData.maxTeams}
                      onChange={(e) => handleInputChange('maxTeams', e.target.value)}
                      error={errors.maxTeams}
                      icon={Users}
                    />
                    
                    <Input
                      label="Jugadores por Equipo (Mínimo)"
                      type="number"
                      placeholder="5"
                      value={formData.minPlayers}
                      onChange={(e) => handleInputChange('minPlayers', e.target.value)}
                      error={errors.minPlayers}
                      icon={Target}
                    />
                    
                    <Input
                      label="Jugadores por Equipo (Máximo)"
                      type="number"
                      placeholder="16"
                      value={formData.maxPlayers}
                      onChange={(e) => handleInputChange('maxPlayers', e.target.value)}
                      error={errors.maxPlayers}
                      icon={Target}
                    />
                  </div>
                </Card.Content>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <Card.Header>
                  <Card.Title>Programación</Card.Title>
                  <Card.Description>Fechas del torneo</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <Input
                    label="Fecha de Inicio"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                    error={errors.startDate}
                    icon={Calendar}
                  />
                  
                  <Input
                    label="Fecha de Fin"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                    error={errors.endDate}
                    icon={Calendar}
                  />
                  
                  <Input
                    label="Premio (Opcional)"
                    placeholder="Ej: Copa + $500.000"
                    value={formData.prize}
                    onChange={(e) => handleInputChange('prize', e.target.value)}
                  />
                </Card.Content>
              </Card>

              {/* Preview Card */}
              <Card className="animate-glow">
                <Card.Header>
                  <Card.Title>Vista Previa</Card.Title>
                </Card.Header>
                
                <Card.Content>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-white/60">Nombre</p>
                      <p className="font-medium text-white">
                        {formData.name || 'Sin nombre'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Categoría</p>
                      <p className="font-medium text-white">
                        {categories.find(c => c.value === formData.category)?.label || 'No seleccionada'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Equipos</p>
                      <p className="font-medium text-white">
                        {formData.minTeams && formData.maxTeams 
                          ? `${formData.minTeams} - ${formData.maxTeams} equipos`
                          : 'No definido'
                        }
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Jugadores por equipo</p>
                      <p className="font-medium text-white">
                        {formData.minPlayers && formData.maxPlayers
                          ? `${formData.minPlayers} - ${formData.maxPlayers}`
                          : 'No definido'
                        }
                      </p>
                    </div>
                  </div>
                </Card.Content>
              </Card>

              {/* Actions */}
              <div className="space-y-3">
                <Button
                  type="submit"
                  loading={loading}
                  className="w-full"
                  icon={Save}
                >
                  {loading ? 'Creando Torneo...' : 'Crear Torneo'}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => navigate('/torneos')}
                  className="w-full"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        </form>
      </motion.div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={handleSuccessModalClose}
        title="¡Torneo Creado!"
        size="sm"
      >
        <Modal.Body>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center mx-auto">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Torneo creado exitosamente</h3>
              <p className="text-white/60">
                El torneo <strong>{formData.name}</strong> ha sido creado y está listo para que comiences a agregar equipos.
              </p>
            </div>
          </div>
        </Modal.Body>
        
        <Modal.Footer>
          <Button onClick={handleSuccessModalClose}>
            Ir a Torneos
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default CrearTorneo
