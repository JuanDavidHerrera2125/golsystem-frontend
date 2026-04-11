import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { motion } from 'framer-motion'
import AppLayout from './components/layout/AppLayout'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen"
      >
        <AppLayout>
          <AppRoutes />
        </AppLayout>
      </motion.div>
    </BrowserRouter>
  )
}

export default App
