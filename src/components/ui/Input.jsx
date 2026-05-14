import React from 'react'
import { motion } from 'framer-motion'

const Input = ({ 
  label, 
  type = 'text', 
  placeholder = '', 
  value = '', 
  onChange, 
  error = '', 
  disabled = false,
  icon: Icon,
  className = '',
  ...props 
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-white/80">
          {label}
        </label>
      )}
      
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40" />
        )}
        
        <motion.input
          whileFocus={{ scale: 1.02 }}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full px-4 py-3 ${Icon ? 'pl-12' : ''} bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-neon-green/50 focus:bg-white/10 transition-all ${error ? 'border-red-500' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          {...props}
        />
      </div>
      
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </div>
  )
}

export const Textarea = ({ 
  label, 
  placeholder = '', 
  value = '', 
  onChange, 
  error = '', 
  disabled = false,
  rows = 4,
  className = '',
  ...props 
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-white/80">
          {label}
        </label>
      )}
      
      <motion.textarea
        whileFocus={{ scale: 1.02 }}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        rows={rows}
        className={`w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-neon-green/50 focus:bg-white/10 transition-all resize-none ${error ? 'border-red-500' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        {...props}
      />
      
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </div>
  )
}

export const Select = ({
  label,
  options = [],
  value = '',
  onChange,
  error = '',
  disabled = false,
  placeholder = 'Seleccionar...',
  className = '',
  ...props
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-white/80">
          {label}
        </label>
      )}

      <div className="relative">
        {/* Select nativo sin Framer Motion para evitar problemas con el dropdown */}
        <select
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full px-4 py-3 pr-10 border rounded-xl transition-all appearance-none cursor-pointer ${error ? 'border-red-500 bg-red-500/10' : 'border-white/10 bg-white/5'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10'} text-white focus:outline-none focus:border-neon-green/50`}
          style={{ minHeight: '48px' }}
          {...props}
        >
          <option value="" disabled className="bg-dark-bg text-white/60">
            {placeholder}
          </option>
          {options.map((option, index) => (
            <option
              key={`${option.value}-${index}`}
              value={option.value}
              className="bg-dark-bg text-white py-2 px-4"
              style={{ backgroundColor: '#1a1a2e', color: 'white', padding: '8px 16px' }}
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* Dropdown arrow indicator */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}

export default Input
