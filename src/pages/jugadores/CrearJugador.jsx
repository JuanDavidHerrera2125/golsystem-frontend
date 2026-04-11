import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, User, Calendar, Phone, Mail, MapPin, Target } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Input'
import Select from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'

const CrearJugador = () => {
  const navigate = useNavigate()
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    position: '',
    number: '',
    age: '',
    email: '',
    phone: '',
    city: '',
    team: '',
    height: '',
    weight: '',
    dominantFoot: '',
    notes: ''
  })

  const [errors, setErrors] = useState({})

  const positions = [
    { value: 'portero', label: 'Portero' },
    { value: 'defensa', label: 'Defensa' },
    { value: 'centrocampista', label: 'Centrocampista' },
    { value: 'delantero', label: 'Delantero' }
  ]

  const teams = [
    { value: 'fc-elite', label: 'FC Elite' },
    { value: 'real-fc', label: 'Real FC' },
    { value: 'atletico-junior', label: 'Atlético Junior' },
    { value: 'deportivo-cali', label: 'Deportivo Cali' }
  ]

  const cities = [
    { value: 'bogota', label: 'Bogotá' },
    { value: 'medellin', label: 'Medellín' },
    { value: 'cali', label: 'Cali' },
    { value: 'barranquilla', label: 'Barranquilla' }
  ]

  const feet = [
    { value: 'derecho', label: 'Derecho' },
    { value: 'izquierdo', label: 'Izquierdo' },
    { value: 'ambidiestro', label: 'Ambidiestro' }
  ]

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.firstName.trim()) newErrors.firstName = 'El nombre es obligatorio'
    if (!formData.lastName.trim()) newErrors.lastName = 'El apellido es obligatorio'
    if (!formData.position) newErrors.position = 'La posición es obligatoria'
    if (!formData.number || formData.number < 1) newErrors.number = 'El número debe ser mayor a 0'
    if (!formData.age || formData.age < 16 || formData.age > 50) newErrors.age = 'La edad debe estar entre 16 y 50 años'
    if (!formData.email.trim()) newErrors.email = 'El email es obligatorio'
    if (!formData.team) newErrors.team = 'El equipo es obligatorio'
    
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
      
      console.log('Creando jugador:', formData)
      setShowSuccessModal(true)
    } catch (error) {
      console.error('Error al crear jugador:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false)
    navigate('/jugadores')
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
          onClick={() => navigate('/jugadores')}
        >
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Crear Nuevo Jugador</h1>
          <p className="text-white/60">Registra un nuevo jugador en el sistema</p>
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
                  <Card.Title>Información Personal</Card.Title>
                  <Card.Description>Datos básicos del jugador</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Nombre"
                      placeholder="Carlos"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      error={errors.firstName}
                      icon={User}
                    />
                    
                    <Input
                      label="Apellido"
                      placeholder="Rodríguez"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      error={errors.lastName}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Select
                      label="Posición"
                      options={positions}
                      value={formData.position}
                      onChange={(e) => handleInputChange('position', e.target.value)}
                      error={errors.position}
                    />
                    
                    <Input
                      label="Número"
                      type="number"
                      placeholder="10"
                      value={formData.number}
                      onChange={(e) => handleInputChange('number', e.target.value)}
                      error={errors.number}
                      icon={Target}
                    />
                    
                    <Input
                      label="Edad"
                      type="number"
                      placeholder="25"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value)}
                      error={errors.age}
                      icon={Calendar}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Email"
                      type="email"
                      placeholder="carlos@ejemplo.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      error={errors.email}
                      icon={Mail}
                    />
                    
                    <Input
                      label="Teléfono"
                      placeholder="3001234567"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      icon={Phone}
                    />
                  </div>
                </Card.Content>
              </Card>

              <Card>
                <Card.Header>
                  <Card.Title>Información Deportiva</Card.Title>
                  <Card.Description>Datos específicos del fútbol</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      label="Equipo"
                      options={teams}
                      value={formData.team}
                      onChange={(e) => handleInputChange('team', e.target.value)}
                      error={errors.team}
                    />
                    
                    <Select
                      label="Ciudad"
                      options={cities}
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="Altura (cm)"
                      type="number"
                      placeholder="175"
                      value={formData.height}
                      onChange={(e) => handleInputChange('height', e.target.value)}
                    />
                    
                    <Input
                      label="Peso (kg)"
                      type="number"
                      placeholder="70"
                      value={formData.weight}
                      onChange={(e) => handleInputChange('weight', e.target.value)}
                    />
                    
                    <Select
                      label="Pie Dominante"
                      options={feet}
                      value={formData.dominantFoot}
                      onChange={(e) => handleInputChange('dominantFoot', e.target.value)}
                    />
                  </div>
                  
                  <Textarea
                    label="Notas Adicionales"
                    placeholder="Observaciones sobre el jugador, habilidades especiales, etc."
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    rows={3}
                  />
                </Card.Content>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <Card.Header>
                  <Card.Title>Configuración</Card.Title>
                  <Card.Description>Configuración del jugador</Card.Description>
                </Card.Header>
                
                <Card.Content>
                  <div className="space-y-4">
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-sm text-white/60 mb-2">Nombre Completo</p>
                      <p className="font-medium text-white">
                        {formData.firstName && formData.lastName 
                          ? `${formData.firstName} ${formData.lastName}`
                          : 'No definido'
                        }
                      </p>
                    </div>
                    
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-sm text-white/60 mb-2">Posición</p>
                      <p className="font-medium text-white">
                        {positions.find(p => p.value === formData.position)?.label || 'No seleccionada'}
                      </p>
                    </div>
                    
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-sm text-white/60 mb-2">Equipo</p>
                      <p className="font-medium text-white">
                        {teams.find(t => t.value === formData.team)?.label || 'No asignado'}
                      </p>
                    </div>
                  </div>
                </Card.Content>
              </Card>

              {/* Preview Card */}
              <Card className="animate-glow">
                <Card.Header>
                  <Card.Title>Vista Previa</Card.Title>
                </Card.Header>
                
                <Card.Content>
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center mx-auto">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">
                        {formData.firstName && formData.lastName 
                          ? `${formData.firstName} ${formData.lastName}`
                          : 'Sin nombre'
                        }
                      </h3>
                      <p className="text-white/60 text-sm">
                        #{formData.number || '00'} · {positions.find(p => p.value === formData.position)?.label || 'Sin posición'}
                      </p>
                      <p className="text-white/60 text-sm">
                        {teams.find(t => t.value === formData.team)?.label || 'Sin equipo'}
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
                  {loading ? 'Creando Jugador...' : 'Crear Jugador'}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => navigate('/jugadores')}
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
        title="¡Jugador Creado!"
        size="sm"
      >
        <Modal.Body>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center mx-auto">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Jugador creado exitosamente</h3>
              <p className="text-white/60">
                El jugador <strong>{formData.firstName} {formData.lastName}</strong> ha sido creado y está listo para participar en los torneos.
              </p>
            </div>
          </div>
        </Modal.Body>
        
        <Modal.Footer>
          <Button onClick={handleSuccessModalClose}>
            Ir a Jugadores
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default CrearJugador
