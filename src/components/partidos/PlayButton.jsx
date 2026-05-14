import React from 'react'

export const PlayButton = ({ estado, onIniciar, onPausar, onReanudar, loading }) => {
  // Determinar qué función y estilo usar según el estado
  const getButtonConfig = () => {
    switch (estado) {
      case 'SIN_INICIAR':
        return {
          onClick: onIniciar,
          color: '#22c55e',
          borderColor: '#16a34a',
          icon: '▶',
          label: 'INICIAR'
        }
      case 'EN_JUEGO':
        return {
          onClick: onPausar,
          color: '#f59e0b',
          borderColor: '#d97706',
          icon: '⏸',
          label: 'PAUSAR'
        }
      case 'PAUSADO':
      case 'ENTRETIEMPO':
        return {
          onClick: onReanudar,
          color: '#3b82f6',
          borderColor: '#2563eb',
          icon: '▶',
          label: 'REANUDAR'
        }
      case 'FINALIZADO':
        return {
          onClick: null,
          color: '#6b7280',
          borderColor: '#4b5563',
          icon: '■',
          label: 'FINALIZADO'
        }
      default:
        return {
          onClick: onIniciar,
          color: '#22c55e',
          borderColor: '#16a34a',
          icon: '▶',
          label: 'INICIAR'
        }
    }
  }

  const config = getButtonConfig()

  return (
    <div className="flex flex-col items-center space-y-2">
      <button
        onClick={config.onClick}
        disabled={loading || !config.onClick}
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: config.color,
          border: `3px solid ${config.borderColor}`,
          cursor: loading || !config.onClick ? 'not-allowed' : 'pointer',
          opacity: loading || !config.onClick ? 0.5 : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold',
          boxShadow: `0 0 20px ${config.color}80`,
          transition: 'all 0.2s ease'
        }}
      >
        {config.icon}
      </button>
      <span className="text-white font-bold text-sm">
        {config.label}
      </span>
    </div>
  )
}

export default PlayButton
