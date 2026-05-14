import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Trophy, Users, Calendar, Target, AlertCircle, Image } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input, { Textarea, Select } from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import { tournamentService } from '../../services/tournamentService'

const CrearTorneo = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    nombre: '',
    categoria: 'MASCULINO',
    tipo: 'LIGA',
    estado: 'CONFIGURACION',
    fechaInicio: '',
    fechaFin: '',
    descripcion: '',
    fase: 'GRUPOS',
    logoUrl: '',
    reglas: {
      puntosGanado: 3,
      puntosEmpatado: 1,
      puntosPerdido: 0,
      minJugadoresPorEquipo: 5,
      maxJugadoresPorEquipo: 10
    }
  })

  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [apiWarning, setApiWarning] = useState('')  // Para alertas tipo 'ya existe'

  // Estado para el modal de configuración de fase
  const [showPhaseModal, setShowPhaseModal] = useState(false)
  const [phaseData, setPhaseData] = useState({
    numeroFase: 1,
    tipoFase: 'GRUPOS',
    cantidadGrupos: 1,
    equiposClasificadosPorGrupo: 2,
    formatoEncuentro: 'SOLO_IDA'
  })

  // Cargar datos del torneo si estamos en modo edición
  useEffect(() => {
    if (isEdit) {
      const loadTorneo = async () => {
        try {
          setLoading(true)
          setApiError('')
          const data = await tournamentService.getById(id)
          console.log('[DEBUG] Datos del torneo cargados:', data)

          // Mapear los campos del backend al formato del formulario
          setFormData({
            nombre: data.nombre || '',
            categoria: data.categoria || 'MASCULINO',
            tipo: data.tipo || 'LIGA',
            estado: data.estado || 'CONFIGURACION',
            fechaInicio: data.fechaInicio || '',
            fechaFin: data.fechaFin || '',
            descripcion: data.descripcion || '',
            fase: data.fase || 'GRUPOS',
            logoUrl: data.logoUrl || '',
            reglas: {
              puntosGanado: data.puntosGanado || 3,
              puntosEmpatado: data.puntosEmpatado || 1,
              puntosPerdido: data.puntosPerdido || 0,
              minJugadoresPorEquipo: data.minJugadores || 5,
              maxJugadoresPorEquipo: data.maxJugadores || 10
            }
          })
        } catch (error) {
          console.error('[DEBUG] Error al cargar torneo:', error)
          setApiError('No se pudo cargar la información del torneo.')
        } finally {
          setLoading(false)
        }
      }
      loadTorneo()
    }
  }, [id, isEdit])

  const categories = [
    { value: 'FEMENINO', label: 'Femenino' },
    { value: 'MASCULINO', label: 'Masculino' },
    { value: 'MIXTO', label: 'Mixto' }
  ]

  const tournamentTypes = [
    { value: 'LIGA', label: 'Liga' },
    { value: 'ELIMINACION_DIRECTA', label: 'Eliminación Directa' },
    { value: 'GRUPOS_ELIMINACION', label: 'Grupos y Eliminación' }
  ]

  const tournamentPhases = [
    { value: 'INSCRIPCION', label: 'Inscripción' },
    { value: 'GRUPOS', label: 'Fase de Grupos' },
    { value: 'ELIMINATORIAS', label: 'Eliminatorias' },
    { value: 'FINALIZADO', label: 'Finalizado' }
  ]

  const formatDateToYYYYMMDD = (dateString) => {
    if (!dateString) return ''
    // Si ya está en formato YYYY-MM-DD, retornar como está
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString

    // Si viene en otro formato, convertir a YYYY-MM-DD
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return ''

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const handleInputChange = (field, value) => {
    if (field.startsWith('reglas.')) {
      const ruleField = field.split('.')[1]
      setFormData(prev => ({
        ...prev,
        reglas: {
          ...prev.reglas,
          [ruleField]: value
        }
      }))
    } else if (field === 'fechaInicio' || field === 'fechaFin') {
      // Asegurar formato YYYY-MM-DD para fechas
      const formattedDate = formatDateToYYYYMMDD(value)
      setFormData(prev => ({ ...prev, [field]: formattedDate }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es obligatorio'
    if (!formData.categoria) newErrors.categoria = 'La categoría es obligatoria'
    if (!formData.tipo) newErrors.tipo = 'El tipo de torneo es obligatorio'
    if (!formData.fase) newErrors.fase = 'La fase es obligatoria'
    if (!formData.fechaInicio) newErrors.fechaInicio = 'La fecha de inicio es obligatoria'
    if (!formData.fechaFin) newErrors.fechaFin = 'La fecha de fin es obligatoria'
    if (!formData.reglas.minJugadoresPorEquipo || formData.reglas.minJugadoresPorEquipo < 1) newErrors['reglas.minJugadoresPorEquipo'] = 'Mínimo 1 jugador'
    if (!formData.reglas.maxJugadoresPorEquipo || formData.reglas.maxJugadoresPorEquipo < formData.reglas.minJugadoresPorEquipo) newErrors['reglas.maxJugadoresPorEquipo'] = 'Debe ser mayor o igual al mínimo'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setApiError('')
    setApiWarning('')
    
    if (!validateForm()) {
      setApiError('Por favor, completa correctamente todos los campos obligatorios resaltados en rojo.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setLoading(true)

    try {
      // Enviar todos los campos que ahora existen en el backend Torneo.java
      // Incluyendo la configuración de fase sincronizada
      const tournamentData = {
        nombre: formData.nombre,
        categoria: formData.categoria,
        tipo: formData.tipo,
        fase: formData.fase,
        fechaInicio: formData.fechaInicio,
        fechaFin: formData.fechaFin,
        descripcion: formData.descripcion,
        logoUrl: formData.logoUrl,
        minJugadores: parseInt(formData.reglas.minJugadoresPorEquipo),
        maxJugadores: parseInt(formData.reglas.maxJugadoresPorEquipo),
        estado: formData.estado,
        // Configuración de fase sincronizada para el backend
        // Las fechas de fase se calcularán automáticamente basándose en los partidos
        faseConfig: phaseData,
        cantidadDeGrupos: phaseData.tipoFase === 'GRUPOS' ? phaseData.cantidadGrupos : null
      }

      console.log('Datos del torneo a enviar:', JSON.stringify(tournamentData, null, 2))

      if (isEdit) {
        await tournamentService.update(id, tournamentData)
      } else {
        await tournamentService.create(tournamentData)
      }
      setShowSuccessModal(true)
    } catch (error) {
      console.error('Error al guardar torneo:', error)

      // Extraer mensaje de error específico del servidor
      let errorMessage = error.response?.data?.message || error.response?.data?.error || ''
      const status = error.response?.status

      // Detectar error de torneo duplicado (409 Conflict)
      const isDuplicateError = errorMessage.toLowerCase().includes('ya existe') ||
                               errorMessage.toLowerCase().includes('duplicate') ||
                               status === 409

      if (isDuplicateError) {
        setApiWarning(errorMessage || 'Este torneo ya existe en el sistema.')
        setApiError('')
      } else if (error.response?.data) {
        // Manejar diferentes formatos de respuesta de error del backend
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data
        } else if (error.response.data.errors) {
          // Errores de validación de campo
          const fieldErrors = Object.entries(error.response.data.errors)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(', ')
          errorMessage = fieldErrors || errorMessage
        }
        setApiError(errorMessage || (isEdit ? 'Error al actualizar el torneo' : 'Error al crear el torneo'))
        setApiWarning('')
      } else if (error.message) {
        setApiError(error.message)
        setApiWarning('')
      } else {
        setApiError(isEdit ? 'Error al actualizar el torneo' : 'Error al crear el torneo')
        setApiWarning('')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false)
    navigate('/torneos')
  }

  // Helper functions for phase configuration
  const handlePhaseChange = (field, value) => {
    setPhaseData(prev => ({
      ...prev,
      [field]: field === 'cantidadGrupos' || field === 'equiposClasificadosPorGrupo' || field === 'numeroFase' 
        ? parseInt(value) || 0 
        : value
    }))
  }

  const savePhaseConfig = () => {
    // Validar configuración de fase
    if (phaseData.cantidadGrupos < 1 || phaseData.cantidadGrupos > 15) {
      alert('La cantidad de grupos debe estar entre 1 y 15')
      return
    }
    if (phaseData.equiposClasificadosPorGrupo < 1) {
      alert('Debe haber al menos 1 equipo clasificado por grupo')
      return
    }

    // Actualizar el formData principal con la configuración de fase
    setFormData(prev => ({
      ...prev,
      fase: phaseData.tipoFase === 'GRUPOS' ? 'GRUPOS' : 'ELIMINACION_DIRECTA'
    }))

    setShowPhaseModal(false)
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
          <h1 className="text-3xl font-bold text-white mb-2">
            {isEdit ? 'Editar Torneo' : 'Crear Nuevo Torneo'}
          </h1>
          <p className="text-white/60">
            {isEdit ? 'Modifica la configuración del torneo' : 'Configura un nuevo torneo en el sistema'}
          </p>
        </div>
      </motion.div>

      {/* Error Message */}
      {apiError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-red-500/50 bg-red-500/10">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-red-400">{apiError}</p>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Warning Message - Torneo duplicado */}
      {apiWarning && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-orange-500/50 bg-orange-500/10">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              <p className="text-orange-400">{apiWarning}</p>
            </div>
          </Card>
        </motion.div>
      )}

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
                    value={formData.nombre}
                    onChange={(e) => handleInputChange('nombre', e.target.value)}
                    error={errors.nombre}
                    icon={Trophy}
                  />
                  
                  <Select
                    label="Tipo de Torneo"
                    options={tournamentTypes}
                    value={formData.tipo}
                    onChange={(e) => handleInputChange('tipo', e.target.value)}
                    error={errors.tipo}
                  />
                  
                  <Select
                    label="Categoría"
                    options={categories}
                    value={formData.categoria}
                    onChange={(e) => handleInputChange('categoria', e.target.value)}
                    error={errors.categoria}
                  />
                  
                  {/* Reemplazo del Select de Fase - Configurador de Mundos */}
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/60">Fase Actual</p>
                        <h3 className="text-lg font-bold text-neon-green uppercase tracking-wider">
                          {formData.fase === 'GRUPOS' ? 'FASE DE GRUPOS' : 
                           formData.fase === 'ELIMINACION_DIRECTA' ? 'ELIMINACIÓN DIRECTA' : 
                           formData.fase || 'FASE DE GRUPOS'}
                        </h3>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        icon={Target}
                        onClick={() => setShowPhaseModal(true)}
                        className="border-neon-green/50 text-neon-green hover:bg-neon-green/10"
                      >
                        Configurar Mundo
                      </Button>
                    </div>
                    <p className="text-xs text-white/40 italic">
                      * Configura grupos, clasificados y formato de encuentros para esta etapa.
                    </p>
                  </div>
                  
                  <Input
                    label="Fecha de Inicio"
                    type="date"
                    value={formData.fechaInicio}
                    onChange={(e) => handleInputChange('fechaInicio', e.target.value)}
                    error={errors.fechaInicio}
                    icon={Calendar}
                  />
                  
                  <Input
                    label="Fecha de Fin"
                    type="date"
                    value={formData.fechaFin}
                    onChange={(e) => handleInputChange('fechaFin', e.target.value)}
                    error={errors.fechaFin}
                    icon={Calendar}
                  />
                  
                  <Textarea
                    label="Descripción (Opcional)"
                    placeholder="Describe el torneo..."
                    value={formData.descripcion}
                    onChange={(e) => handleInputChange('descripcion', e.target.value)}
                    rows={3}
                  />
                  
                  <Input
                    label="URL del Logo (Opcional)"
                    placeholder="https://ejemplo.com/logo.png"
                    value={formData.logoUrl}
                    onChange={(e) => handleInputChange('logoUrl', e.target.value)}
                    icon={Image}
                  />
                </Card.Content>
              </Card>

              <Card>
                <Card.Header>
                  <Card.Title>Reglas del Torneo</Card.Title>
                  <Card.Description>Configura las reglas y límites del torneo</Card.Description>
                </Card.Header>
                
                <Card.Content className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="Puntos por Victoria"
                      type="number"
                      value={formData.reglas.puntosGanado}
                      onChange={(e) => handleInputChange('reglas.puntosGanado', e.target.value)}
                      icon={Target}
                    />
                    
                    <Input
                      label="Puntos por Empate"
                      type="number"
                      value={formData.reglas.puntosEmpatado}
                      onChange={(e) => handleInputChange('reglas.puntosEmpatado', e.target.value)}
                      icon={Target}
                    />
                    
                    <Input
                      label="Puntos por Derrota"
                      type="number"
                      value={formData.reglas.puntosPerdido}
                      onChange={(e) => handleInputChange('reglas.puntosPerdido', e.target.value)}
                      icon={Target}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Jugadores por Equipo (Mínimo)"
                      type="number"
                      placeholder="5"
                      value={formData.reglas.minJugadoresPorEquipo}
                      onChange={(e) => handleInputChange('reglas.minJugadoresPorEquipo', e.target.value)}
                      error={errors['reglas.minJugadoresPorEquipo']}
                      icon={Users}
                    />
                    
                    <Input
                      label="Jugadores por Equipo (Máximo)"
                      type="number"
                      placeholder="16"
                      value={formData.reglas.maxJugadoresPorEquipo}
                      onChange={(e) => handleInputChange('reglas.maxJugadoresPorEquipo', e.target.value)}
                      error={errors['reglas.maxJugadoresPorEquipo']}
                      icon={Users}
                    />
                  </div>
                </Card.Content>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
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
                        {formData.nombre || 'Sin nombre'}
                      </p>
                    </div>
                    
                    {formData.logoUrl && (
                      <div>
                        <p className="text-sm text-white/60 mb-2">Logo</p>
                        <img 
                          src={formData.logoUrl} 
                          alt="Logo del torneo" 
                          className="w-16 h-16 object-cover rounded-lg border border-white/20"
                          onError={(e) => {e.target.style.display = 'none'}}
                        />
                      </div>
                    )}
                    
                    <div>
                      <p className="text-sm text-white/60">Categoría</p>
                      <p className="font-medium text-white">
                        {categories.find(c => c.value === formData.categoria)?.label || 'No seleccionada'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Tipo</p>
                      <p className="font-medium text-white">
                        {tournamentTypes.find(t => t.value === formData.tipo)?.label || 'No seleccionado'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Fase Configurada</p>
                      <p className="font-medium text-white">
                        {phaseData.tipoFase === 'GRUPOS' 
                          ? `Fase de Grupos (${phaseData.cantidadGrupos} grupos)` 
                          : 'Eliminación Directa'}
                      </p>
                      <p className="text-xs text-white/40">
                        {phaseData.equiposClasificadosPorGrupo} clasificados por grupo • {phaseData.formatoEncuentro === 'SOLO_IDA' ? 'Solo Ida' : 'Ida y Vuelta'}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Fechas</p>
                      <p className="font-medium text-white">
                        {formData.fechaInicio && formData.fechaFin
                          ? `${formData.fechaInicio} - ${formData.fechaFin}`
                          : 'No definidas'
                        }
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-white/60">Jugadores por equipo</p>
                      <p className="font-medium text-white">
                        {formData.reglas.minJugadoresPorEquipo && formData.reglas.maxJugadoresPorEquipo
                          ? `${formData.reglas.minJugadoresPorEquipo} - ${formData.reglas.maxJugadoresPorEquipo}`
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
                  {loading
                    ? (isEdit ? 'Actualizando...' : 'Creando...')
                    : (isEdit ? 'Actualizar Torneo' : 'Crear Torneo')}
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
        title={isEdit ? '¡Torneo Actualizado!' : '¡Torneo Creado!'}
        size="sm"
      >
        <Modal.Body>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center mx-auto">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                {isEdit ? 'Torneo actualizado exitosamente' : 'Torneo creado exitosamente'}
              </h3>
              <p className="text-white/60">
                El torneo <strong>{formData.nombre}</strong> ha sido {isEdit ? 'actualizado' : 'creado'} y está listo para que comiences a agregar equipos.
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

      {/* Phase Configuration Modal - Configurador de Mundos */}
      <Modal
        isOpen={showPhaseModal}
        onClose={() => setShowPhaseModal(false)}
        title="Configuración de Fase Profesional"
        size="lg"
      >
        <Modal.Body className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Tipo de Fase"
              options={[
                { value: 'GRUPOS', label: 'Fase de Grupos' },
                { value: 'ELIMINACION_DIRECTA', label: 'Eliminación Directa' }
              ]}
              value={phaseData.tipoFase}
              onChange={(e) => handlePhaseChange('tipoFase', e.target.value)}
            />
            <Input
              label="Número de Fase"
              type="number"
              min="1"
              value={phaseData.numeroFase}
              onChange={(e) => handlePhaseChange('numeroFase', e.target.value)}
            />
          </div>

          {phaseData.tipoFase === 'GRUPOS' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Cantidad de Grupos (1-15)"
                type="number"
                min="1"
                max="15"
                value={phaseData.cantidadGrupos}
                onChange={(e) => handlePhaseChange('cantidadGrupos', e.target.value)}
              />
              <Input
                label="Equipos Clasificados por Grupo"
                type="number"
                min="1"
                value={phaseData.equiposClasificadosPorGrupo}
                onChange={(e) => handlePhaseChange('equiposClasificadosPorGrupo', e.target.value)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Formato de Encuentro"
              options={[
                { value: 'SOLO_IDA', label: 'Solo Ida' },
                { value: 'IDA_Y_VUELTA', label: 'Ida y Vuelta' }
              ]}
              value={phaseData.formatoEncuentro}
              onChange={(e) => handlePhaseChange('formatoEncuentro', e.target.value)}
            />
            <div className="flex items-end">
              <p className="text-xs text-white/40">
                * Las fechas de inicio y fin se calcularán automáticamente cuando se generen los partidos del todos contra todos.
              </p>
            </div>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 p-3 rounded-lg flex items-start space-x-2">
            <Target className="w-5 h-5 text-blue-400 mt-0.5" />
            <p className="text-xs text-blue-200">
              Al confirmar, el sistema preparará la estructura de {phaseData.tipoFase === 'GRUPOS' ? `${phaseData.cantidadGrupos} grupos` : 'eliminación directa'}. 
              Las fechas de la fase se calcularán automáticamente basándose en el primer y último partido programado.
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" onClick={() => setShowPhaseModal(false)}>Cancelar</Button>
          <Button onClick={savePhaseConfig} icon={Save}>Confirmar Configuración</Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default CrearTorneo
