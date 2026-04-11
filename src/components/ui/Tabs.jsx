import React, { useState } from 'react'
import { motion } from 'framer-motion'

const Tabs = ({ 
  tabs = [], 
  defaultTab = 0, 
  onChange,
  className = '',
  variant = 'default'
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab)

  const handleTabChange = (index) => {
    setActiveTab(index)
    onChange?.(index, tabs[index])
  }

  const variants = {
    default: 'border-b border-white/10',
    pills: 'bg-white/5 p-1 rounded-xl'
  }

  return (
    <div className={`${className}`}>
      {/* Tab Headers */}
      <div className={`flex ${variant === 'default' ? 'space-x-8' : 'space-x-2'} ${variants[variant]}`}>
        {tabs.map((tab, index) => (
          <motion.button
            key={index}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleTabChange(index)}
            className={`relative py-3 px-4 text-sm font-medium transition-all ${
              variant === 'default'
                ? `text-white/60 hover:text-white ${
                    activeTab === index 
                      ? 'text-neon-green' 
                      : ''
                  }`
                : `rounded-lg transition-all ${
                    activeTab === index
                      ? 'bg-gradient-to-r from-neon-green/20 to-green-500/20 text-neon-green'
                      : 'text-white/60 hover:text-white'
                  }`
            }`}
          >
            {tab.label}

            {variant === 'default' && activeTab === index && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-green"
                initial={false}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tabs[activeTab]?.content}
      </div>
    </div>
  )
}

export const TabPanel = ({ children, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

Tabs.Panel = TabPanel

export default Tabs
