import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Save, Users, AlertCircle, Image, Link2, Upload, X } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import { teamService } from '../../services/teamService'
import { tournamentService } from '../../services/tournamentService'
import { uploadService } from '../../services/uploadService'

const CrearEquipo = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  
  // Debug: mostrar modo actual
  console.log('[DEBUG] Modo:', isEdit ? 'EDICIÓN' : 'CREACIÓN', 'ID:', id)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [loading, setLoading] = useState(false)

  // Lista de torneos disponibles
  const [torneosDisponibles, setTorneosDisponibles] = useState([])
  const [loadingTorneos, setLoadingTorneos] = useState(false)

  // Estados para subida de logo
  const [logoInputMode, setLogoInputMode] = useState('url') // 'url' o 'file'
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)

  const [formData, setFormData] = useState({
    codigoEquipo: '',
    nombre: '',
    logoUrl: '',
    torneoId: ''
  })

  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [apiWarning, setApiWarning] = useState('')  // Para alertas tipo 'ya inscrito'

  // Cargar datos del equipo si estamos en modo edición
  useEffect(() => {
    if (isEdit) {
      const loadEquipo = async () => {
        try {
          setLoading(true)
          setApiError('')
          const data = await teamService.getById(id)
          console.log('[DEBUG] Datos del equipo cargados:', data)

          // Mapear los campos del backend al formato del formulario
          setFormData({
            codigoEquipo: data.codigoEquipo || '',
            nombre: data.nombre || '',
            logoUrl: data.logoUrl || '',
            torneoId: data.torneoId?.toString() || ''
          })
        } catch (error) {
          console.error('[DEBUG] Error al cargar equipo:', error)
          setApiError('No se pudo cargar la información del equipo.')
        } finally {
          setLoading(false)
        }
      }
      loadEquipo()
    }
  }, [id, isEdit])

  // Cargar torneos en configuración al montar el componente
  useEffect(() => {
    const fetchTorneos = async () => {
      try {
        setLoadingTorneos(true)
        // Obtener torneos en configuración (disponibles para inscribir equipos)
        const data = await tournamentService.getInConfiguration()
        console.log('[DEBUG] Torneos cargados:', data)
        console.log('[DEBUG] Cantidad de torneos:', data?.length || 0)
        setTorneosDisponibles(data || [])
      } catch (error) {
        console.error('Error cargando torneos', error)
        setApiError('Error al cargar la lista de torneos disponibles')
      } finally {
        setLoadingTorneos(false)
      }
    }

    fetchTorneos()
  }, [])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  // Manejar selección de archivo de logo
  const handleLogoFileChange = async (e) => {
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
      setPreviewFile(reader.result)
    }
    reader.readAsDataURL(file)

    // Subir archivo
    setUploadingLogo(true)
    setApiError('')
    
    try {
      const response = await uploadService.uploadLogo(file)
      setFormData(prev => ({ ...prev, logoUrl: response.url }))
    } catch (error) {
      console.error('Error subiendo logo:', error)
      setApiError('Error al subir el logo. Intenta nuevamente.')
      setPreviewFile(null)
    } finally {
      setUploadingLogo(false)
    }
  }

  // Limpiar logo seleccionado
  const clearLogo = () => {
    setFormData(prev => ({ ...prev, logoUrl: '' }))
    setPreviewFile(null)
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.codigoEquipo.trim()) newErrors.codigoEquipo = 'El código es obligatorio'
    if (!formData.nombre.trim()) newErrors.nombre = 'El nombre es obligatorio'
    if (!formData.torneoId) newErrors.torneoId = 'Debes seleccionar un torneo'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setApiError('')
    setApiWarning('')
    if (!validateForm()) return

    setLoading(true)

    try {
      // Payload según EquipoRequestDTO del backend
      const teamData = {
        codigoEquipo: formData.codigoEquipo,
        nombre: formData.nombre,
        logoUrl: formData.logoUrl,
        activo: true,
        torneoId: parseInt(formData.torneoId)
      }

      if (isEdit) {
        await teamService.update(id, teamData)
      } else {
        await teamService.create(teamData)
      }
      setShowSuccessModal(true)
    } catch (error) {
      console.error('Error al guardar equipo:', error)

      // Extraer mensaje de error del servidor
      let errorMessage = error.response?.data?.message || error.response?.data?.error || ''
      const status = error.response?.status

      // Detectar error de equipo ya inscrito (400 o 409)
      const isDuplicateError = errorMessage.toLowerCase().includes('ya está inscrito') ||
                               errorMessage.toLowerCase().includes('ya inscrito') ||
                               errorMessage.toLowerCase().includes('duplicate') ||
                               status === 409

      if (isDuplicateError) {
        setApiWarning('Este equipo ya está inscrito en el torneo seleccionado.')
        setApiError('')  // Limpiar error general
      } else {
        setApiError(errorMessage || (isEdit ? 'Error al actualizar el equipo' : 'Error al crear el equipo'))
        setApiWarning('')
      }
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
          <h1 className="text-3xl font-bold text-white mb-2">
            {isEdit ? 'Editar Equipo' : 'Inscribir Nuevo Equipo'}
          </h1>
          <p className="text-white/60">
            {isEdit ? 'Modifica los datos del equipo' : 'Registra un equipo y vincúlalo a un torneo existente'}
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

      {/* Warning Message - Equipo ya inscrito */}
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
                  <Card.Title>Información del Equipo</Card.Title>
                  <Card.Description>Datos básicos requeridos por el sistema</Card.Description>
                </Card.Header>

                <Card.Content className="space-y-4">
                  <Input
                    label="Código del Equipo *"
                    placeholder="Ej: FC001"
                    value={formData.codigoEquipo}
                    onChange={(e) => handleInputChange('codigoEquipo', e.target.value)}
                    error={errors.codigoEquipo}
                    icon={Users}
                  />

                  <Input
                    label="Nombre del Equipo *"
                    placeholder="Ej: FC Elite"
                    value={formData.nombre}
                    onChange={(e) => handleInputChange('nombre', e.target.value)}
                    error={errors.nombre}
                    icon={Users}
                  />

                  {/* Selector de modo de entrada del logo */}
                  <div className="flex items-center space-x-4 mb-4">
                    <label className="text-sm font-medium text-white/80">Escudo/Logo:</label>
                    <div className="flex bg-white/5 rounded-lg p-1">
                      <button
                        type="button"
                        onClick={() => setLogoInputMode('url')}
                        className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                          logoInputMode === 'url' 
                            ? 'bg-neon-green text-black font-medium' 
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        <Link2 className="w-4 h-4 inline mr-1" />
                        URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setLogoInputMode('file')}
                        className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                          logoInputMode === 'file' 
                            ? 'bg-neon-green text-black font-medium' 
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        <Upload className="w-4 h-4 inline mr-1" />
                        Archivo
                      </button>
                    </div>
                  </div>

                  {/* Input según modo seleccionado */}
                  {logoInputMode === 'url' ? (
                    <>
                      <Input
                        label="URL del Escudo/Logo"
                        placeholder="https://ejemplo.com/logo.png"
                        value={formData.logoUrl}
                        onChange={(e) => handleInputChange('logoUrl', e.target.value)}
                        icon={Image}
                      />
                      <p className="text-xs text-white/40 -mt-2">Ingresa la URL de la imagen del escudo del equipo</p>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/gif,image/webp"
                          onChange={handleLogoFileChange}
                          disabled={uploadingLogo}
                          className="hidden"
                          id="logo-file-input"
                        />
                        <label
                          htmlFor="logo-file-input"
                          className={`flex items-center justify-center w-full px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                            uploadingLogo 
                              ? 'border-white/20 bg-white/5 cursor-not-allowed' 
                              : 'border-white/20 bg-white/5 hover:border-neon-green/50 hover:bg-white/10'
                          }`}
                        >
                          {uploadingLogo ? (
                            <div className="flex items-center space-x-2">
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-neon-green"></div>
                              <span className="text-white/60">Subiendo logo...</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <Upload className="w-5 h-5 text-white/60" />
                              <span className="text-white/60">Click para seleccionar imagen</span>
                            </div>
                          )}
                        </label>
                      </div>
                      <p className="text-xs text-white/40">Formatos: JPEG, PNG, GIF, WebP. Máx: 5MB</p>
                    </div>
                  )}

                  {/* Vista previa del logo */}
                  {(formData.logoUrl || previewFile) && (
                    <div className="flex items-center space-x-4 p-4 bg-white/5 rounded-lg">
                      <img
                        src={previewFile || formData.logoUrl}
                        alt="Vista previa del escudo"
                        className="w-16 h-16 rounded-full object-cover bg-white/10 border-2 border-white/20"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                      <div className="hidden w-16 h-16 rounded-full bg-white/10 items-center justify-center">
                        <Image className="w-8 h-8 text-white/40" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white/60">Vista previa del escudo</p>
                        <p className="text-xs text-white/40 truncate">
                          {logoInputMode === 'file' ? 'Archivo subido' : formData.logoUrl}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={clearLogo}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        title="Eliminar logo"
                      >
                        <X className="w-4 h-4 text-white/60 hover:text-red-400" />
                      </button>
                    </div>
                  )}

                  {/* DEBUG INFO - Visible en desarrollo */}
                  {process.env.NODE_ENV === 'development' && (
                    <div className="p-2 bg-blue-500/10 border border-blue-500/30 rounded-lg mb-2">
                      <p className="text-xs text-blue-400">
                        DEBUG: {torneosDisponibles.length} torneo(s) cargado(s)
                        {torneosDisponibles.length > 0 && (
                          <span> - IDs: {torneosDisponibles.map(t => t.id).join(', ')}</span>
                        )}
                      </p>
                    </div>
                  )}

                  {/* Selector de Torneo - Campo obligatorio */}
                  <div className="pt-4">
                    {/* Select nativo como alternativa si el componente falla */}
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      {`${isEdit ? 'Cambiar' : 'Inscribir en'} Torneo *`}
                    </label>
                    <select
                      value={String(formData.torneoId || '')}
                      onChange={(e) => {
                        console.log('[DEBUG] Torneo seleccionado:', e.target.value)
                        handleInputChange('torneoId', e.target.value)
                      }}
                      disabled={loadingTorneos || torneosDisponibles.length === 0}
                      className={`w-full px-4 py-3 pr-10 border rounded-xl appearance-none cursor-pointer text-white focus:outline-none focus:border-neon-green/50 ${errors.torneoId ? 'border-red-500 bg-red-500/10' : 'border-white/10 bg-white/5'} ${loadingTorneos || torneosDisponibles.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10'}`}
                      style={{ minHeight: '48px' }}
                    >
                      <option value="" disabled>
                        {loadingTorneos ? 'Cargando torneos...' : torneosDisponibles.length === 0 ? 'No hay torneos disponibles' : 'Seleccione un torneo disponible'}
                      </option>
                      {torneosDisponibles.map((torneo) => (
                        <option
                          key={torneo.id}
                          value={String(torneo.id)}
                          style={{ backgroundColor: '#1a1a2e', color: 'white' }}
                        >
                          {torneo.nombre} (ID: {torneo.id})
                        </option>
                      ))}
                    </select>
                    {errors.torneoId && (
                      <p className="text-sm text-red-400 mt-1">{errors.torneoId}</p>
                    )}
                    {isEdit && formData.torneoId && (
                      <p className="text-xs text-white/50 mt-1">
                        Torneo actual: {torneosDisponibles.find(t => String(t.id) === String(formData.torneoId))?.nombre || 'No encontrado'}
                      </p>
                    )}
                    {torneosDisponibles.length === 0 && !loadingTorneos && (
                      <div className="mt-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                        <p className="text-xs text-yellow-400">
                          No hay torneos en configuración disponibles.
                        </p>
                        <p className="text-xs text-white/60 mt-1">
                          Crea un torneo primero en <Link to="/torneos/crear" className="text-neon-green hover:underline">Crear Torneo</Link>
                        </p>
                      </div>
                    )}
                    {torneosDisponibles.length > 0 && (
                      <p className="text-xs text-neon-green mt-1">
                        {torneosDisponibles.length} torneo(s) disponible(s) para inscripción
                      </p>
                    )}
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
                  <div className="space-y-4">
                    {/* Logo del equipo */}
                    <div className="flex justify-center mb-4">
                      {formData.logoUrl ? (
                        <img
                          src={formData.logoUrl}
                          alt="Escudo del equipo"
                          className="w-20 h-20 rounded-full object-cover bg-white/10 border-2 border-neon-green/50"
                          onError={(e) => {
                            e.target.style.display = 'none'
                            e.target.nextSibling.style.display = 'flex'
                          }}
                        />
                      ) : null}
                      <div className={`w-20 h-20 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center ${formData.logoUrl ? 'hidden' : 'flex'}`}>
                        <Users className="w-10 h-10 text-white/40" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-white/60">Código</p>
                        <p className="font-medium text-white">
                          {formData.codigoEquipo || 'Sin código'}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-white/60">Nombre</p>
                        <p className="font-medium text-white">
                          {formData.nombre || 'Sin nombre'}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-white/60">Torneo</p>
                        <p className="font-medium text-neon-green">
                          {torneosDisponibles.find(t => t.id.toString() === formData.torneoId)?.nombre || 'No seleccionado'}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card.Content>
              </Card>

              {/* Actions */}
              <div className="space-y-3">
                <Button
                  type="submit"
                  loading={loading}
                  disabled={!isEdit && (!formData.torneoId || torneosDisponibles.length === 0)}
                  className="w-full"
                  icon={Save}
                >
                  {loading
                    ? (isEdit ? 'Actualizando...' : 'Creando Equipo...')
                    : (isEdit ? 'Actualizar Equipo' : 'Crear Equipo')}
                </Button>
                {!formData.torneoId && (
                  <p className="text-xs text-center text-yellow-400">
                    Selecciona un torneo para guardar el equipo
                  </p>
                )}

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
        title={isEdit ? '¡Equipo Actualizado!' : '¡Equipo Creado!'}
        size="sm"
      >
        <Modal.Body>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-neon-green to-green-500 rounded-full flex items-center justify-center mx-auto">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                {isEdit ? 'Equipo actualizado exitosamente' : 'Equipo creado exitosamente'}
              </h3>
              <p className="text-white/60">
                El equipo <strong>{formData.nombre}</strong> ha sido {isEdit ? 'actualizado' : 'inscrito en el torneo'}{' '}
                {!isEdit && (
                  <strong className="text-neon-green">
                    {torneosDisponibles.find(t => t.id.toString() === formData.torneoId)?.nombre}
                  </strong>
                )}{' '}
                y está listo para comenzar.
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
