import React from 'react'
import { motion } from 'framer-motion'

const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  className = '',
  icon: Icon
}) => {
  const variants = {
    default: 'bg-white/10 text-white/80 border border-white/20',
    success: 'bg-neon-green/20 text-neon-green border border-neon-green/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    danger: 'bg-red-500/20 text-red-400 border border-red-500/30',
    info: 'bg-electric-blue/20 text-electric-blue border border-electric-blue/30',
    neon: 'bg-gradient-to-r from-neon-green/20 to-green-500/20 text-neon-green border border-neon-green/30'
  }

  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  }

  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center space-x-1.5 rounded-full font-medium ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {Icon && <Icon className="w-3 h-3" />}
      <span>{children}</span>
    </motion.span>
  )
}

export const StatusBadge = ({ status, className = '' }) => {
  const statusConfig = {
    active: { variant: 'success', label: 'Activo' },
    inactive: { variant: 'default', label: 'Inactivo' },
    pending: { variant: 'warning', label: 'Pendiente' },
    completed: { variant: 'info', label: 'Completado' },
    cancelled: { variant: 'danger', label: 'Cancelado' },
    'en-juego': { variant: 'neon', label: 'En Juego' },
    'finalizado': { variant: 'info', label: 'Finalizado' },
    'programado': { variant: 'warning', label: 'Programado' }
  }

  const config = statusConfig[status] || { variant: 'default', label: status }

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  )
}

export default Badge
