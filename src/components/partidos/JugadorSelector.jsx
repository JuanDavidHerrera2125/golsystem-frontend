import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Search, 
  User,
  Check,
  X,
  Shield
} from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'

/**
 * JugadorSelector - Modal para seleccionar jugador en eventos
 * 
 * Casos de uso:
 * 1. Seleccionar autor de un gol
 * 2. Seleccionar jugador para tarjeta
 * 3. Seleccionar jugador que sale/entra en sustitución
 * 
 * Características:
 * - Filtrado por nombre/dorsal
 * - Indicadores de tarjetas acumuladas
 * - Jugadores suspendidos marcados
 * - Accesible desde Match Center
 */

const JugadorSelector = ({ 
  isOpen, 
  onClose, 
  jugadores = [], 
  tipoEvento, 
  titulo, 
  color = 'blue',
  onSelect 
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedJugador, setSelectedJugador] = useState(null)
  const [tipoGol, setTipoGol] = useState('NORMAL')
  
  // Filtrar jugadores
  const jugadoresFiltrados = jugadores.filter(jugador => {
    const searchLower = searchTerm.toLowerCase()
    return (
      jugador.nombre?.toLowerCase().includes(searchLower) ||
      jugador.dorsal?.toString().includes(searchLower) ||
      jugador.posicion?.toLowerCase().includes(searchLower)
    )
  })
  
  // Separar titulares y suplentes (si hay info de titularidad)
  const titulares = jugadoresFiltrados.filter(j => j.esTitular !== false)
  const suplentes = jugadoresFiltrados.filter(j => j.esTitular === false)
  
  const handleSelectJugador = (jugador) => {
    setSelectedJugador(jugador)
  }
  
  const confirmarSeleccion = () => {
    if (!selectedJugador) return
    
    const datos = {
      jugador: selectedJugador,
      tipoGol: tipoEvento === 'GOL' ? tipoGol : null
    }
    
    onSelect && onSelect(datos)
    resetAndClose()
  }
  
  const resetAndClose = () => {
    setSearchTerm('')
    setSelectedJugador(null)
    setTipoGol('NORMAL')
    onClose()
  }
  
  const getTipoGolLabel = (tipo) => {
    const labels = {
      'NORMAL': 'Gol Normal',
      'PENAL': 'Penal',
      'TIRO_LIBRE': 'Tiro Libre',
      'CABEZA': 'De Cabeza',
      'AUTOGOL': 'Autogol'
    }
    return labels[tipo] || tipo
  }
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title={titulo}
      size="lg"
    >
      <div className="space-y-4">
        {/* Barra de búsqueda */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40" />
          <Input
            type="text"
            placeholder="Buscar por nombre, dorsal o posición..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/5"
          />
        </div>
        
        {/* Tipo de Gol (solo para goles) */}
        {tipoEvento === 'GOL' && (
          <div className="flex flex-wrap gap-2">
            {['NORMAL', 'PENAL', 'TIRO_LIBRE', 'CABEZA', 'AUTOGOL'].map(tipo => (
              <button
                key={tipo}
                onClick={() => setTipoGol(tipo)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  tipoGol === tipo
                    ? 'bg-green-500 text-white'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                {getTipoGolLabel(tipo)}
              </button>
            ))}
          </div>
        )}
        
        {/* Lista de Jugadores */}
        <div className="max-h-80 overflow-y-auto space-y-2">
          {/* Sección Titulares */}
          {titulares.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-white/50 uppercase mb-2 px-2">
                Titulares ({titulares.length})
              </h4>
              {titulares.map(jugador => (
                <JugadorCard
                  key={jugador.id}
                  jugador={jugador}
                  isSelected={selectedJugador?.id === jugador.id}
                  onClick={() => handleSelectJugador(jugador)}
                />
              ))}
            </div>
          )}
          
          {/* Sección Suplentes */}
          {suplentes.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-white/50 uppercase mb-2 px-2">
                Suplentes ({suplentes.length})
              </h4>
              {suplentes.map(jugador => (
                <JugadorCard
                  key={jugador.id}
                  jugador={jugador}
                  isSelected={selectedJugador?.id === jugador.id}
                  onClick={() => handleSelectJugador(jugador)}
                />
              ))}
            </div>
          )}
          
          {/* Sin resultados */}
          {jugadoresFiltrados.length === 0 && (
            <div className="text-center py-8">
              <User className="w-12 h-12 mx-auto text-white/20 mb-2" />
              <p className="text-sm text-white/40">
                No se encontraron jugadores
              </p>
            </div>
          )}
        </div>
        
        {/* Botones de acción */}
        <div className="flex space-x-3 pt-4 border-t border-white/10">
          <Button
            variant="outline"
            className="flex-1"
            onClick={resetAndClose}
          >
            <X className="w-4 h-4 mr-2" />
            Cancelar
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={confirmarSeleccion}
            disabled={!selectedJugador}
            style={{ 
              backgroundColor: color === 'green' ? '#10b981' : 
                               color === 'yellow' ? '#eab308' : 
                               color === 'red' ? '#ef4444' : '#3b82f6'
            }}
          >
            <Check className="w-4 h-4 mr-2" />
            Confirmar
          </Button>
        </div>
      </div>
    </Modal>
  )
}

/**
 * Card individual de jugador
 */
const JugadorCard = ({ jugador, isSelected, onClick }) => {
  // Verificar si está suspendido
  const estaSuspendido = jugador.suspensionRestante > 0
  
  // Verificar tarjetas acumuladas
  const tarjetasAmarillas = jugador.tarjetasAmarillas || 0
  const tarjetasRojas = jugador.tarjetasRojas || 0
  
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={estaSuspendido}
      className={`w-full p-3 rounded-lg flex items-center space-x-3 transition-all ${
        estaSuspendido
          ? 'bg-red-500/10 opacity-50 cursor-not-allowed'
          : isSelected
            ? 'bg-white/20 border-2 border-white/40'
            : 'bg-white/5 hover:bg-white/10 border-2 border-transparent'
      }`}
    >
      {/* Dorsal */}
      <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center font-bold text-lg text-white">
        {jugador.dorsal || '-'}
      </div>
      
      {/* Info del jugador */}
      <div className="flex-1 text-left">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-white">
            {jugador.nombre} {jugador.apellido}
          </span>
          {jugador.esCapitan && (
            <Badge variant="warning" className="text-xs px-1.5 py-0.5">
              C
            </Badge>
          )}
        </div>
        
        <div className="flex items-center space-x-3 mt-1">
          <span className="text-xs text-white/50">
            {jugador.posicion || 'Jugador'}
          </span>
          
          {/* Indicadores de tarjetas */}
          {tarjetasAmarillas > 0 && (
            <div className="flex items-center space-x-0.5">
              {Array.from({ length: Math.min(tarjetasAmarillas, 2) }).map((_, i) => (
                <div key={i} className="w-2 h-3 bg-yellow-500 rounded-sm" />
              ))}
            </div>
          )}
          {tarjetasRojas > 0 && (
            <div className="w-2 h-3 bg-red-500 rounded-sm" />
          )}
        </div>
        
        {/* Aviso de suspensión */}
        {estaSuspendido && (
          <p className="text-xs text-red-400 mt-1">
            ⚠️ Suspendido ({jugador.suspensionRestante} partidos)
          </p>
        )}
      </div>
      
      {/* Indicador de selección */}
      {isSelected && (
        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}
    </motion.button>
  )
}

export default JugadorSelector
