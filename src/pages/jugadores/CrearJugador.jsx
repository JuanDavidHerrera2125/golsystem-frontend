import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link, useParams, useLocation } from 'react-router-dom'
import { ArrowLeft, Save, User, Calendar, Phone, Mail, MapPin, Target, AlertCircle, Upload, Link2, X, Image } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Input'
import Select from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import { playerService } from '../../services/playerService'
import { uploadService } from '../../services/uploadService'
import { teamService } from '../../services/teamService'

const CrearJugador = () => {
  const navigate = useNavigate()
  const { equipoId: equipoIdFromUrl, jugadorId } = useParams()
  const location = useLocation()
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Detectar modo: desde equipo (equipo pre-seleccionado) o desde jugadores (libre)
  const isFromTeam = !!equipoIdFromUrl
  const isEditMode = !!jugadorId
  const effectiveEquipoId = equipoIdFromUrl || ''
  
  const [formData, setFormData] = useState({
    documentoIdentidad: '',
    nombres: '',
    apellidos: '',
    posicion: '',
    numeroCamiseta: '',
    edad: '',
    email: '',
    telefono: '',
    ciudad: '',
    equipoId: effectiveEquipoId, // Pre-llenar si viene desde equipo
    altura: '',
    peso: '',
    pieDominante: '',
    notas: '',
    fotoUrl: ''
  })

  // Estados para subida de foto
  const [fotoInputMode, setFotoInputMode] = useState('url') // 'url' o 'file'
  const [uploadingFoto, setUploadingFoto] = useState(false)
  const [previewFoto, setPreviewFoto] = useState(null)

  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')

  const positions = [
    { value: 'portero', label: 'Portero' },
    { value: 'defensa', label: 'Defensa' },
    { value: 'centrocampista', label: 'Centrocampista' },
    { value: 'delantero', label: 'Delantero' }
  ]

  // Estado para equipos reales desde la API
  const [equipos, setEquipos] = useState([])
  const [loadingEquipos, setLoadingEquipos] = useState(false)

  // Función para cargar equipos
  const cargarEquipos = async () => {
    try {
      setLoadingEquipos(true)
      setApiError('') // Limpiar error anterior
      const data = await teamService.getAll()
      console.log('Equipos recibidos del backend:', data)
      console.log('Tipo de data:', typeof data)
      console.log('Es array?:', Array.isArray(data))
      
      // Debug: ver estructura del primer equipo si existe
      if (Array.isArray(data) && data.length > 0) {
        console.log('Primer equipo recibido:', data[0])
        console.log('Campos del primer equipo:', Object.keys(data[0]))
      } else if (data && typeof data === 'object' && data.content && data.content.length > 0) {
        console.log('Primer equipo (desde content):', data.content[0])
        console.log('Campos del primer equipo:', Object.keys(data.content[0]))
      }
      
      // Manejar diferentes formatos de respuesta
      let equiposArray = []
      if (Array.isArray(data)) {
        equiposArray = data
      } else if (data && typeof data === 'object') {
        equiposArray = data.content || data.data || data.equipos || data.items || []
      }
      
      console.log('Array de equipos procesado:', equiposArray)
      console.log('Cantidad de equipos:', equiposArray.length)
      
      if (equiposArray.length === 0) {
        setEquipos([])
        setApiError('No hay equipos disponibles. Debes crear un equipo primero en la sección de Equipos.')
        return
      }
      
      // Mapear al formato {value, label} para el Select
      const equiposFormateados = equiposArray.map(equipo => ({
        value: String(equipo.id),
        label: `${equipo.nombre} (${equipo.codigoEquipo})`
      }))
      
      console.log('Equipos formateados para el select:', equiposFormateados)
      setEquipos(equiposFormateados)
    } catch (error) {
      console.error('Error cargando equipos:', error)
      setEquipos([])
      setApiError('Error al cargar equipos: ' + (error.message || 'Verifica que el backend esté funcionando en http://localhost:8080'))
    } finally {
      setLoadingEquipos(false)
    }
  }

  // Función para cargar un equipo específico (cuando viene desde un equipo)
  const cargarEquipoEspecifico = async (id) => {
    try {
      setLoadingEquipos(true)
      const equipo = await teamService.getById(id)
      if (equipo) {
        setEquipos([{
          value: String(equipo.id),
          label: `${equipo.nombre} (${equipo.codigoEquipo})`
        }])
        // Asegurar que el equipoId esté en el formData
        setFormData(prev => ({
          ...prev,
          equipoId: String(equipo.id)
        }))
      }
    } catch (error) {
      console.error('Error cargando equipo específico:', error)
    } finally {
      setLoadingEquipos(false)
    }
  }

  // Función para cargar datos de un jugador en modo edición
  const cargarJugador = async (id) => {
    try {
      setLoading(true)
      const jugador = await playerService.getById(id)
      if (jugador) {
        setFormData({
          documentoIdentidad: jugador.documentoIdentidad || '',
          nombres: jugador.nombres || '',
          apellidos: jugador.apellidos || '',
          posicion: jugador.posicion || '',
          numeroCamiseta: jugador.numeroCamiseta || '',
          edad: jugador.edad || '',
          email: jugador.email || '',
          telefono: jugador.telefono || '',
          ciudad: jugador.ciudad || '',
          equipoId: jugador.equipoId ? String(jugador.equipoId) : '',
          altura: jugador.altura || '',
          peso: jugador.peso || '',
          pieDominante: jugador.pieDominante || '',
          notas: jugador.notas || '',
          fotoUrl: jugador.fotoUrl || ''
        })
      }
    } catch (error) {
      console.error('Error cargando jugador:', error)
      setApiError('Error al cargar los datos del jugador')
    } finally {
      setLoading(false)
    }
  }

  // Cargar equipos al montar el componente
  useEffect(() => {
    cargarEquipos()
  }, [])

  // Cargar equipo específico cuando viene desde un equipo
  useEffect(() => {
    if (isFromTeam && effectiveEquipoId) {
      cargarEquipoEspecifico(effectiveEquipoId)
    }
  }, [isFromTeam, effectiveEquipoId])

  // Cargar datos del jugador en modo edición
  useEffect(() => {
    if (isEditMode && jugadorId) {
      cargarJugador(jugadorId)
    }
  }, [isEditMode, jugadorId])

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

  // Manejar selección de archivo de foto
  const handleFotoFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setApiError('El archivo debe ser una imagen (JPEG, PNG, GIF o WebP)')
      return
    }

    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setApiError('El archivo no puede superar los 5MB')
      return
    }

    // Crear preview local
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewFoto(reader.result)
    }
    reader.readAsDataURL(file)

    // Subir archivo
    setUploadingFoto(true)
    setApiError('')
    
    try {
      const response = await uploadService.uploadFotoJugador(file)
      setFormData(prev => ({ ...prev, fotoUrl: response.url }))
    } catch (error) {
      console.error('Error subiendo foto:', error)
      setApiError('Error al subir la foto. Intenta nuevamente.')
      setPreviewFoto(null)
    } finally {
      setUploadingFoto(false)
    }
  }

  // Limpiar foto seleccionada
  const clearFoto = () => {
    setFormData(prev => ({ ...prev, fotoUrl: '' }))
    setPreviewFoto(null)
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.documentoIdentidad.trim()) newErrors.documentoIdentidad = 'El documento de identidad es obligatorio'
    if (!formData.nombres.trim()) newErrors.nombres = 'El nombre es obligatorio'
    if (!formData.apellidos.trim()) newErrors.apellidos = 'El apellido es obligatorio'
    if (!formData.posicion) newErrors.posicion = 'La posición es obligatoria'
    if (!formData.numeroCamiseta || formData.numeroCamiseta < 1) newErrors.numeroCamiseta = 'El número debe ser mayor a 0'
    if (!formData.edad || formData.edad < 16 || formData.edad > 50) newErrors.edad = 'La edad debe estar entre 16 y 50 años'
    if (!formData.email.trim()) newErrors.email = 'El email es obligatorio'
    // Solo validar equipo si NO viene desde un equipo (en ese caso ya está pre-seleccionado)
    if (!isFromTeam && !formData.equipoId) newErrors.equipoId = 'El equipo es obligatorio'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    setApiError('')
    if (!validateForm()) return
    
    setLoading(true)
    
    try {
      const playerData = {
        documentoIdentidad: formData.documentoIdentidad,
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        posicion: formData.posicion,
        numeroCamiseta: parseInt(formData.numeroCamiseta),
        edad: parseInt(formData.edad),
        email: formData.email,
        telefono: formData.telefono,
        ciudad: formData.ciudad,
        equipoId: parseInt(formData.equipoId),
        altura: formData.altura ? parseFloat(formData.altura) : null,
        peso: formData.peso ? parseFloat(formData.peso) : null,
        pieDominante: formData.pieDominante,
        notas: formData.notas,
        fotoUrl: formData.fotoUrl,
        activo: true  // Campo requerido por el backend
      }
      
      console.log('[DEBUG Frontend] Datos a enviar:', playerData)
      console.log('[DEBUG Frontend] equipoId:', playerData.equipoId, typeof playerData.equipoId)
      
      if (isEditMode && jugadorId) {
        await playerService.update(jugadorId, playerData)
      } else {
        await playerService.create(playerData)
      }
      setShowSuccessModal(true)
    } catch (error) {
      console.error(isEditMode ? 'Error al actualizar jugador:' : 'Error al crear jugador:', error)
      console.error('Error response:', error.response)
      
      let errorMessage = isEditMode ? 'Error al actualizar el jugador' : 'Error al crear el jugador'
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.response?.status === 400) {
        errorMessage = 'Datos inválidos. Verifica que todos los campos obligatorios estén completos.'
      } else if (error.response?.status === 404) {
        errorMessage = 'El equipo seleccionado no existe.'
      } else if (error.message) {
        errorMessage = error.message
      }
      
      setApiError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false)
    if (isFromTeam && equipoIdFromUrl) {
      navigate(`/equipos/${equipoIdFromUrl}`)
    } else {
      navigate('/jugadores')
    }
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
          onClick={() => navigate(isFromTeam ? `/equipos/${equipoIdFromUrl}` : '/jugadores')}
        >
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {isEditMode ? 'Editar Jugador' : isFromTeam ? 'Agregar Jugador al Equipo' : 'Crear Nuevo Jugador'}
          </h1>
          <p className="text-white/60">
            {isEditMode 
              ? 'Modifica los datos del jugador' 
              : isFromTeam 
                ? 'Registra un nuevo jugador para este equipo' 
                : 'Registra un nuevo jugador en el sistema'}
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
                  {/* Foto del Jugador */}
                  <div className="flex items-start space-x-4">
                    {/* Preview de foto */}
                    <div className="flex-shrink-0">
                      {(formData.fotoUrl || previewFoto) ? (
                        <div className="relative">
                          <img
                            src={previewFoto || formData.fotoUrl}
                            alt="Foto del jugador"
                            className="w-24 h-24 rounded-full object-cover border-2 border-neon-green/50"
                          />
                          <button
                            type="button"
                            onClick={clearFoto}
                            className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
                            title="Eliminar foto"
                          >
                            <X className="w-3 h-3 text-white" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center border-2 border-dashed border-white/20">
                          <User className="w-10 h-10 text-white/40" />
                        </div>
                      )}
                    </div>

                    {/* Selector de modo y input */}
                    <div className="flex-1 space-y-3">
                      <label className="text-sm font-medium text-white/80">Foto del Jugador</label>
                      
                      {/* Tabs de modo */}
                      <div className="flex bg-white/5 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => setFotoInputMode('url')}
                          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                            fotoInputMode === 'url' 
                              ? 'bg-neon-green text-black font-medium' 
                              : 'text-white/60 hover:text-white'
                          }`}
                        >
                          <Link2 className="w-4 h-4 inline mr-1" />
                          URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setFotoInputMode('file')}
                          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                            fotoInputMode === 'file' 
                              ? 'bg-neon-green text-black font-medium' 
                              : 'text-white/60 hover:text-white'
                          }`}
                        >
                          <Upload className="w-4 h-4 inline mr-1" />
                          Archivo
                        </button>
                      </div>

                      {/* Input según modo */}
                      {fotoInputMode === 'url' ? (
                        <Input
                          placeholder="https://ejemplo.com/foto.jpg"
                          value={formData.fotoUrl}
                          onChange={(e) => handleInputChange('fotoUrl', e.target.value)}
                          icon={Image}
                        />
                      ) : (
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/gif,image/webp"
                            onChange={handleFotoFileChange}
                            disabled={uploadingFoto}
                            className="hidden"
                            id="foto-file-input"
                          />
                          <label
                            htmlFor="foto-file-input"
                            className={`flex items-center justify-center w-full px-3 py-2 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                              uploadingFoto 
                                ? 'border-white/20 bg-white/5 cursor-not-allowed' 
                                : 'border-white/20 bg-white/5 hover:border-neon-green/50 hover:bg-white/10'
                            }`}
                          >
                            {uploadingFoto ? (
                              <div className="flex items-center space-x-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-neon-green"></div>
                                <span className="text-sm text-white/60">Subiendo...</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <Upload className="w-4 h-4 text-white/60" />
                                <span className="text-sm text-white/60">Seleccionar imagen</span>
                              </div>
                            )}
                          </label>
                        </div>
                      )}
                      <p className="text-xs text-white/40">Formatos: JPEG, PNG, GIF, WebP. Máx: 5MB</p>
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-4">
                    <Input
                      label="Documento de Identidad"
                      placeholder="123456789"
                      value={formData.documentoIdentidad}
                      onChange={(e) => handleInputChange('documentoIdentidad', e.target.value)}
                      error={errors.documentoIdentidad}
                      icon={User}
                    />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Nombres"
                      placeholder="Carlos"
                      value={formData.nombres}
                      onChange={(e) => handleInputChange('nombres', e.target.value)}
                      error={errors.nombres}
                      icon={User}
                    />
                    
                    <Input
                      label="Apellidos"
                      placeholder="Rodríguez"
                      value={formData.apellidos}
                      onChange={(e) => handleInputChange('apellidos', e.target.value)}
                      error={errors.apellidos}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Select
                      label="Posición"
                      options={positions}
                      value={formData.posicion}
                      onChange={(e) => handleInputChange('posicion', e.target.value)}
                      error={errors.posicion}
                    />
                    
                    <Input
                      label="Número de Camiseta"
                      type="number"
                      placeholder="10"
                      value={formData.numeroCamiseta}
                      onChange={(e) => handleInputChange('numeroCamiseta', e.target.value)}
                      error={errors.numeroCamiseta}
                      icon={Target}
                    />
                    
                    <Input
                      label="Edad"
                      type="number"
                      placeholder="25"
                      value={formData.edad}
                      onChange={(e) => handleInputChange('edad', e.target.value)}
                      error={errors.edad}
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
                      value={formData.telefono}
                      onChange={(e) => handleInputChange('telefono', e.target.value)}
                      icon={Phone}
                    />
                  </div>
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
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-white/80">
                        Equipo {isFromTeam ? '' : '*'}
                      </label>

                      {isFromTeam ? (
                        // Modo desde equipo: mostrar equipo pre-seleccionado (solo lectura)
                        <div className="px-4 py-3 border rounded-xl bg-neon-green/20 border-neon-green/50">
                          <p className="text-white font-medium">
                            {equipos.find(e => String(e.value) === String(effectiveEquipoId))?.label || 'Cargando equipo...'}
                          </p>
                          <p className="text-xs text-neon-green mt-1">Equipo pre-seleccionado</p>
                        </div>
                      ) : (
                        // Modo libre: mostrar select para elegir equipo
                        <>
                          <div className="flex items-center justify-between mb-2">
                            <button
                              type="button"
                              onClick={cargarEquipos}
                              disabled={loadingEquipos}
                              className="text-xs text-neon-green hover:text-green-400 disabled:opacity-50"
                            >
                              {loadingEquipos ? 'Recargando...' : '↻ Recargar equipos'}
                            </button>
                          </div>

                          <select
                            value={String(formData.equipoId || '')}
                            onChange={(e) => {
                              console.log('[DEBUG] Equipo seleccionado:', e.target.value)
                              handleInputChange('equipoId', e.target.value)
                            }}
                            disabled={loadingEquipos || equipos.length === 0}
                            className={`w-full px-4 py-3 pr-10 border rounded-xl appearance-none cursor-pointer text-white focus:outline-none focus:border-neon-green/50 ${errors.equipoId ? 'border-red-500 bg-red-500/10' : 'border-white/10 bg-white/5'} ${loadingEquipos || equipos.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10'}`}
                            style={{ minHeight: '48px' }}
                          >
                            <option value="" disabled>
                              {loadingEquipos ? 'Cargando equipos...' : equipos.length === 0 ? 'No hay equipos disponibles' : 'Seleccione un equipo'}
                            </option>
                            {equipos.map((equipo) => (
                              <option
                                key={equipo.value}
                                value={equipo.value}
                                style={{ backgroundColor: '#1a1a2e', color: 'white' }}
                              >
                                {equipo.label}
                              </option>
                            ))}
                          </select>

                          {errors.equipoId && (
                            <p className="text-sm text-red-400 mt-1">{errors.equipoId}</p>
                          )}

                          {equipos.length === 0 && !loadingEquipos && (
                            <div className="mt-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                              <p className="text-xs text-yellow-400">
                                ⚠️ No hay equipos disponibles.
                              </p>
                              <p className="text-xs text-white/60 mt-1">
                                Crea un equipo primero en <Link to="/equipos/crear" className="text-neon-green hover:underline">Crear Equipo</Link>
                              </p>
                            </div>
                          )}

                          {equipos.length > 0 && (
                            <p className="text-xs text-neon-green mt-1">
                              {equipos.length} equipo(s) disponible(s)
                            </p>
                          )}
                        </>
                      )}
                    </div>
                    
                    <Select
                      label="Ciudad"
                      options={cities}
                      value={formData.ciudad}
                      onChange={(e) => handleInputChange('ciudad', e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="Altura (cm)"
                      type="number"
                      placeholder="175"
                      value={formData.altura}
                      onChange={(e) => handleInputChange('altura', e.target.value)}
                    />
                    
                    <Input
                      label="Peso (kg)"
                      type="number"
                      placeholder="70"
                      value={formData.peso}
                      onChange={(e) => handleInputChange('peso', e.target.value)}
                    />
                    
                    <Select
                      label="Pie Dominante"
                      options={feet}
                      value={formData.pieDominante}
                      onChange={(e) => handleInputChange('pieDominante', e.target.value)}
                    />
                  </div>
                  
                  <Textarea
                    label="Notas Adicionales"
                    placeholder="Observaciones sobre el jugador, habilidades especiales, etc."
                    value={formData.notas}
                    onChange={(e) => handleInputChange('notas', e.target.value)}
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
                        {formData.nombres && formData.apellidos 
                          ? `${formData.nombres} ${formData.apellidos}`
                          : 'No definido'
                        }
                      </p>
                    </div>
                    
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-sm text-white/60 mb-2">Posición</p>
                      <p className="font-medium text-white">
                        {positions.find(p => p.value === formData.posicion)?.label || 'No seleccionada'}
                      </p>
                    </div>
                    
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-sm text-white/60 mb-2">Equipo</p>
                      <p className="font-medium text-white">
                        {equipos.find(t => t.value === formData.equipoId)?.label || 'No asignado'}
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
                    {(formData.fotoUrl || previewFoto) ? (
                      <img
                        src={previewFoto || formData.fotoUrl}
                        alt="Foto del jugador"
                        className="w-20 h-20 rounded-full object-cover border-2 border-neon-green/50 mx-auto"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center mx-auto">
                        <User className="w-10 h-10 text-white" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-white text-lg">
                        {formData.nombres && formData.apellidos 
                          ? `${formData.nombres} ${formData.apellidos}`
                          : 'Sin nombre'
                        }
                      </h3>
                      <p className="text-white/60 text-sm">
                        #{formData.numeroCamiseta || '00'} · {positions.find(p => p.value === formData.posicion)?.label || 'Sin posición'}
                      </p>
                      <p className="text-white/60 text-sm">
                        {equipos.find(t => t.value === formData.equipoId)?.label || 'Sin equipo'}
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
                    ? (isEditMode ? 'Actualizando...' : 'Creando Jugador...') 
                    : (isEditMode ? 'Actualizar Jugador' : 'Crear Jugador')}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => navigate(isFromTeam ? `/equipos/${equipoIdFromUrl}` : '/jugadores')}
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
        title={isEditMode ? '¡Jugador Actualizado!' : '¡Jugador Creado!'}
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
                El jugador <strong>{formData.nombres} {formData.apellidos}</strong> ha sido creado y está listo para participar en los torneos.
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
