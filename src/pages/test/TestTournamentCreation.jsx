import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Play, AlertCircle, CheckCircle } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input, { Select } from '../../components/ui/Input'
import { tournamentService } from '../../services/tournamentService'

// ENUMS del backend - asegúrate de que coincidan exactamente
const CATEGORIA_ENUMS = [
  { value: 'FEMENINO', label: 'Femenino' },
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'MIXTO', label: 'Mixto' }
]

const TIPO_ENUMS = [
  { value: 'LIGA', label: 'Liga' },
  { value: 'ELIMINACION_DIRECTA', label: 'Eliminación Directa' },
  { value: 'GRUPOS_ELIMINACION', label: 'Grupos y Eliminación' }
]

const FASE_ENUMS = [
  { value: 'INSCRIPCION', label: 'Inscripción' },
  { value: 'GRUPOS', label: 'Fase de Grupos' },
  { value: 'ELIMINATORIAS', label: 'Eliminatorias' },
  { value: 'FINALIZADO', label: 'Finalizado' }
]

const TestTournamentCreation = () => {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  
  // Estado del formulario sin datos quemados
  const [formData, setFormData] = useState({
    nombre: '',
    categoria: 'MASCULINO',  // Valor por defecto
    tipo: 'LIGA',          // Valor por defecto
    estado: 'CONFIGURACION',
    fechaInicio: '',
    fechaFin: '',
    descripcion: '',
    fase: 'GRUPOS',       // Valor por defecto
    cantidadDeGrupos: 1,
    reglas: {
      puntosGanado: 3,
      puntosEmpatado: 1,
      puntosPerdido: 0,
      minJugadoresPorEquipo: 5,
      maxJugadoresPorEquipo: 10
    }
  })

  const testTournamentCreation = async () => {
    setLoading(true)
    setError('')
    setResult(null)

    try {
      console.log('Iniciando prueba de creación de torneo...')
      
      const tournamentData = {
        nombre: formData.nombre || 'Torneo Test ' + new Date().getTime(),
        categoria: formData.categoria,
        tipo: formData.tipo,
        estado: formData.estado,
        fechaInicio: formData.fechaInicio,
        fechaFin: formData.fechaFin,
        descripcion: formData.descripcion,
        fase: formData.fase,
        cantidadDeGrupos: parseInt(formData.cantidadDeGrupos),
        reglas: {
          puntosGanado: parseInt(formData.reglas.puntosGanado),
          puntosEmpatado: parseInt(formData.reglas.puntosEmpatado),
          puntosPerdido: parseInt(formData.reglas.puntosPerdido),
          minJugadoresPorEquipo: parseInt(formData.reglas.minJugadoresPorEquipo),
          maxJugadoresPorEquipo: parseInt(formData.reglas.maxJugadoresPorEquipo)
        }
      }

      console.log('Datos enviados:', tournamentData)
      
      const response = await tournamentService.create(tournamentData)
      console.log('Respuesta del servidor:', response)
      
      setResult({
        success: true,
        tournament: response,
        message: 'Torneo creado exitosamente'
      })
    } catch (error) {
      console.error('Error detallado:', error)
      
      const errorInfo = {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data ? JSON.parse(error.config?.data) : null
        }
      }
      
      setError(JSON.stringify(errorInfo, null, 2))
      setResult({
        success: false,
        error: errorInfo
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Trophy className="w-8 h-8" />
          Test de Creación de Torneo
        </h1>
        <p className="text-white/60">Prueba la API de creación de torneos para diagnosticar el error 400</p>
      </motion.div>

      {/* Test Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Formulario de Prueba</Card.Title>
            <Card.Description>
              Completa los campos para probar la creación de torneos
            </Card.Description>
          </Card.Header>
          
          <Card.Content className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nombre del Torneo"
                placeholder="Ej: Copa Test 2024"
                value={formData.nombre}
                onChange={(e) => setFormData(prev => ({ ...prev, nombre: e.target.value }))}
              />
              
              <Select
                label="Categoría (ENUM)"
                options={CATEGORIA_ENUMS}
                value={formData.categoria}
                onChange={(e) => setFormData(prev => ({ ...prev, categoria: e.target.value }))}
              />
              
              <Select
                label="Tipo de Torneo (ENUM)"
                options={TIPO_ENUMS}
                value={formData.tipo}
                onChange={(e) => setFormData(prev => ({ ...prev, tipo: e.target.value }))}
              />
              
              <Select
                label="Fase (ENUM)"
                options={FASE_ENUMS}
                value={formData.fase}
                onChange={(e) => setFormData(prev => ({ ...prev, fase: e.target.value }))}
              />
              
              <Input
                label="Fecha de Inicio"
                type="date"
                value={formData.fechaInicio}
                onChange={(e) => setFormData(prev => ({ ...prev, fechaInicio: e.target.value }))}
              />
              
              <Input
                label="Fecha de Fin"
                type="date"
                value={formData.fechaFin}
                onChange={(e) => setFormData(prev => ({ ...prev, fechaFin: e.target.value }))}
              />
              
              <Input
                label="Cantidad de Grupos"
                type="number"
                min="1"
                value={formData.cantidadDeGrupos}
                onChange={(e) => setFormData(prev => ({ ...prev, cantidadDeGrupos: e.target.value }))}
              />
              
              <Input
                label="Descripción"
                placeholder="Descripción del torneo..."
                value={formData.descripcion}
                onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
              />
            </div>
            
            <div className="border-t border-white/10 pt-4">
              <h4 className="text-white font-medium mb-3">Reglas del Torneo</h4>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <Input
                  label="Puntos Ganado"
                  type="number"
                  value={formData.reglas.puntosGanado}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    reglas: { ...prev.reglas, puntosGanado: e.target.value }
                  }))}
                />
                
                <Input
                  label="Puntos Empatado"
                  type="number"
                  value={formData.reglas.puntosEmpatado}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    reglas: { ...prev.reglas, puntosEmpatado: e.target.value }
                  }))}
                />
                
                <Input
                  label="Puntos Perdido"
                  type="number"
                  value={formData.reglas.puntosPerdido}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    reglas: { ...prev.reglas, puntosPerdido: e.target.value }
                  }))}
                />
                
                <Input
                  label="Min Jugadores"
                  type="number"
                  value={formData.reglas.minJugadoresPorEquipo}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    reglas: { ...prev.reglas, minJugadoresPorEquipo: e.target.value }
                  }))}
                />
                
                <Input
                  label="Max Jugadores"
                  type="number"
                  value={formData.reglas.maxJugadoresPorEquipo}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    reglas: { ...prev.reglas, maxJugadoresPorEquipo: e.target.value }
                  }))}
                />
              </div>
            </div>
            
            <Button
              onClick={testTournamentCreation}
              loading={loading}
              className="w-full"
              icon={Play}
            >
              {loading ? 'Probando...' : 'Probar Creación de Torneo'}
            </Button>
          </Card.Content>
        </Card>
      </motion.div>

      {/* Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className={result.success ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                {result.success ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span className="text-green-400">Éxito</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <span className="text-red-400">Error</span>
                  </>
                )}
              </Card.Title>
              <Card.Description>
                {result.success ? 'La solicitud se completó exitosamente' : 'La solicitud falló'}
              </Card.Description>
            </Card.Header>
            
            <Card.Content>
              {result.success ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-white/60 mb-1">Mensaje:</p>
                    <p className="text-green-400">{result.message}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/60 mb-1">Respuesta del servidor:</p>
                    <pre className="bg-black/30 p-3 rounded text-xs text-green-300 overflow-auto">
                      {JSON.stringify(result.tournament, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-white/60 mb-2">Detalles del error:</p>
                  <pre className="bg-black/30 p-3 rounded text-xs text-red-300 overflow-auto max-h-96">
                    {error}
                  </pre>
                </div>
              )}
            </Card.Content>
          </Card>
        </motion.div>
      )}

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <Card.Header>
            <Card.Title>Instrucciones</Card.Title>
            <Card.Description>
              Cómo utilizar esta página de prueba
            </Card.Description>
          </Card.Header>
          
          <Card.Content>
            <div className="space-y-3 text-sm text-white/60">
              <p>1. Asegúrate de que tu backend Spring Boot esté corriendo en http://localhost:8080</p>
              <p>2. Abre la consola del desarrollador del navegador (F12)</p>
              <p>3. Haz clic en "Probar Creación de Torneo"</p>
              <p>4. Observa los logs en la consola para ver los detalles de la solicitud y respuesta</p>
              <p>5. Si hay un error 400, revisa los datos enviados y los mensajes de validación del backend</p>
            </div>
          </Card.Content>
        </Card>
      </motion.div>
    </div>
  )
}

export default TestTournamentCreation
