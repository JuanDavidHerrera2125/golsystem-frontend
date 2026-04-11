import React from 'react'
import { motion } from 'framer-motion'

const MainContent = ({ children }) => {
  return (
    <motion.main
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex-1 overflow-y-auto p-6"
    >
      <div className="max-w-7xl mx-auto">
        {children}
      </div>
    </motion.main>
  )
}

export default MainContent
