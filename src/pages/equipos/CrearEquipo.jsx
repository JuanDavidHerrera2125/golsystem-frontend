import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Users, MapPin, Calendar, Trophy, User } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Input'
import Select from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'

const CrearEquipo = () => {
  const navigate = useNavigate()
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    captain: '',
    city: '',
    founded: '',
    maxPlayers: '16',
    homeStadium: '',
    colors: '',
    achievements: ''
  })

  const [errors, setErrors] = useState({})

  const cities = [
    { value: 'bogota', label: 'Bogotá' },
    { value: 'medellin', label: 'Medellín' },
    { value: 'cali', label: 'Cali' },
    { value: 'barranquilla', label: 'Barranquilla' },
    { value: 'cartagena', label: 'Cartagena' }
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
    if (!formData.captain.trim()) newErrors.captain = 'El capitán es obligatorio'
    if (!formData.city) newErrors.city = 'La ciudad es obligatoria'
    if (!formData.maxPlayers || formData.maxPlayers < 1) newErrors.maxPlayers = 'Debe tener al menos 1 jugador'
    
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
      
      console.log('Creando equipo:', formData)
      setShowSuccessModal(true)
    } catch (error) {
      console.error('Error al crear equipo:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false)
    navigate('/equipos')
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
          onClick={() => navigate('/equipos')}
        >
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Crear Nuevo Equipo</h1>
          <p className="text-white/60">Registra un nuevo equipo en el sistema</p>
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
                  <Card.Description>Datos básicos del equipo</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <Input
                    label="Nombre del Equipo"
                    placeholder="Ej: FC Elite"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    error={errors.name}
                    icon={Users}
                  />
                  
                  <Textarea
                    label="Descripción"
                    placeholder="Describe la historia, filosofía y características del equipo..."
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                  />
                  
                  <Input
                    label="Capitán del Equipo"
                    placeholder="Nombre completo del capitán"
                    value={formData.captain}
                    onChange={(e) => handleInputChange('captain', e.target.value)}
                    error={errors.captain}
                    icon={User}
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      label="Ciudad"
                      options={cities}
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      error={errors.city}
                    />
                    
                    <Input
                      label="Año de Fundación"
                      type="number"
                      placeholder="2020"
                      value={formData.founded}
                      onChange={(e) => handleInputChange('founded', e.target.value)}
                      icon={Calendar}
                    />
                  </div>
                </Card.Content>
              </Card>

              <Card>
                <Card.Header>
                  <Card.Title>Detalles Adicionales</Card.Title>
                  <Card.Description>Información complementaria del equipo</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <Input
                    label="Estadio Local"
                    placeholder="Nombre del estadio o cancha habitual"
                    value={formData.homeStadium}
                    onChange={(e) => handleInputChange('homeStadium', e.target.value)}
                    icon={MapPin}
                  />
                  
                  <Input
                    label="Colores del Equipo"
                    placeholder="Ej: Azul y Rojo"
                    value={formData.colors}
                    onChange={(e) => handleInputChange('colors', e.target.value)}
                  />
                  
                  <Textarea
                    label="Logros y Títulos"
                    placeholder="Lista los campeonatos y reconocimientos importantes..."
                    value={formData.achievements}
                    onChange={(e) => handleInputChange('achievements', e.target.value)}
                    rows={4}
                  />
                </Card.Content>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <Card.Header>
                  <Card.Title>Configuración</Card.Title>
                  <Card.Description>Configuración del equipo</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <Input
                    label="Máximo de Jugadores"
                    type="number"
                    placeholder="16"
                    value={formData.maxPlayers}
                    onChange={(e) => handleInputChange('maxPlayers', e.target.value)}
                    error={errors.maxPlayers}
                    icon={Users}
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
                      <p className="text-sm text-white/60">Capitán</p>
                      <p className="font-medium text-white">
                        {formData.captain || 'No asignado'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Ciudad</p>
                      <p className="font-medium text-white">
                        {cities.find(c => c.value === formData.city)?.label || 'No seleccionada'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Jugadores Máximos</p>
                      <p className="font-medium text-white">
                        {formData.maxPlayers || 'No definido'}
                      </p>
                    </div>
                  </div>
                </Card.Content>
              </Card>

              {/* Quick Actions */}
              <Card>
                <Card.Header>
                  <Card.Title>Acciones Rápidas</Card.Title>
                </Card.Header>
                
                <Card.Content className="space-y-3">
                  <Button variant="outline" className="w-full" icon={Users}>
                    Agregar Jugadores
                  </Button>
                  <Button variant="outline" className="w-full" icon={Trophy}>
                    Inscribir en Torneo
                  </Button>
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
                  {loading ? 'Creando Equipo...' : 'Crear Equipo'}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => navigate('/equipos')}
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
        title="¡Equipo Creado!"
        size="sm"
      >
        <Modal.Body>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center mx-auto">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Equipo creado exitosamente</h3>
              <p className="text-white/60">
                El equipo <strong>{formData.name}</strong> ha sido creado y está listo para que comiences a agregar jugadores.
              </p>
            </div>
          </div>
        </Modal.Body>
        
        <Modal.Footer>
          <Button onClick={handleSuccessModalClose}>
            Ir a Equipos
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default CrearEquipo
