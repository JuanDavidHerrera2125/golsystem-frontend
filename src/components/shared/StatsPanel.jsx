import React from 'react'
import { motion } from 'framer-motion'
import { Target, Activity, TrendingUp, Shield, Clock } from 'lucide-react'
import Card from '../ui/Card'

const StatsPanel = ({ statistics, title = "Estadísticas del Partido" }) => {
  const getIcon = (label) => {
    switch (label.toLowerCase()) {
      case 'posesión':
        return <Activity className="w-5 h-5" />
      case 'tiros':
      case 'tiros al arco':
        return <Target className="w-5 h-5" />
      case 'corners':
        return <TrendingUp className="w-5 h-5" />
      case 'faltas':
        return <Shield className="w-5 h-5" />
      case 'tarjetas amarillas':
      case 'tarjetas rojas':
        return <Clock className="w-5 h-5" />
      default:
        return <Activity className="w-5 h-5" />
    }
  }

  const getColor = (label) => {
    switch (label.toLowerCase()) {
      case 'posesión':
        return 'from-purple-500 to-pink-500'
      case 'tiros':
        return 'from-neon-green to-green-500'
      case 'tiros al arco':
        return 'from-electric-blue to-blue-500'
      case 'corners':
        return 'from-yellow-500 to-orange-500'
      case 'faltas':
        return 'from-red-500 to-pink-500'
      case 'tarjetas amarillas':
        return 'from-yellow-600 to-orange-600'
      case 'tarjetas rojas':
        return 'from-red-600 to-red-700'
      default:
        return 'from-white/20 to-white/10'
    }
  }

  return (
    <Card>
      <div className="p-6">
        <h3 className="text-xl font-bold text-white mb-6">{title}</h3>
        
        <div className="space-y-4">
          {statistics.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 bg-gradient-to-br ${getColor(stat.label)} rounded-lg flex items-center justify-center`}>
                      {getIcon(stat.label)}
                    </div>
                    <span className="font-medium text-white">{stat.label}</span>
                  </div>
                </div>
                
                {/* Values */}
                <div className="flex items-center space-x-4 mb-3">
                  <div className="text-right flex-1">
                    <p className="font-bold text-2xl text-white">{stat.home}</p>
                  </div>
                  
                  <div className="flex-1">
                    <div className="w-full bg-white/10 rounded-full h-3">
                      <div className="flex h-3 rounded-full overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-neon-green to-green-500 transition-all duration-1000" 
                          style={{ width: `${(stat.home / (stat.home + stat.away)) * 100}%` }}
                        ></div>
                        <div 
                          className="bg-gradient-to-r from-electric-blue to-blue-500 transition-all duration-1000" 
                          style={{ width: `${(stat.away / (stat.home + stat.away)) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-left flex-1">
                    <p className="font-bold text-2xl text-white">{stat.away}</p>
                  </div>
                </div>
                
                {/* Percentage */}
                <div className="flex justify-center space-x-4 text-sm">
                  <span className="text-neon-green font-medium">
                    {((stat.home / (stat.home + stat.away)) * 100).toFixed(1)}%
                  </span>
                  <span className="text-white/40">vs</span>
                  <span className="text-electric-blue font-medium">
                    {((stat.away / (stat.home + stat.away)) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Summary */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 bg-neon-green/20 rounded-lg">
              <p className="text-2xl font-bold text-neon-green">
                {statistics.filter(s => s.home > s.away).length}
              </p>
              <p className="text-sm text-white/60">Estadísticas ganadas</p>
            </div>
            <div className="p-3 bg-electric-blue/20 rounded-lg">
              <p className="text-2xl font-bold text-electric-blue">
                {statistics.filter(s => s.away > s.home).length}
              </p>
              <p className="text-sm text-white/60">Estadísticas ganadas</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default StatsPanel
