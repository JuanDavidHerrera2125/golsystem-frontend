import React from 'react'
import { motion } from 'framer-motion'
import { User } from 'lucide-react'

const LineupField = ({ homeTeam, awayTeam, homeLineup, awayLineup, compact = false }) => {
  const getPositionStyle = (position, isHome = true) => {
    const fieldWidth = compact ? 300 : 400
    const fieldHeight = compact ? 200 : 250
    const centerX = fieldWidth / 2
    const centerY = fieldHeight / 2
    
    const positions = {
      // Home team (bottom)
      'POR': { x: centerX, y: fieldHeight - 30 },
      'DEF-L': { x: centerX - 80, y: fieldHeight - 80 },
      'DEF-LC': { x: centerX - 40, y: fieldHeight - 80 },
      'DEF-RC': { x: centerX + 40, y: fieldHeight - 80 },
      'DEF-R': { x: centerX + 80, y: fieldHeight - 80 },
      'MED-L': { x: centerX - 80, y: fieldHeight - 130 },
      'MED-C': { x: centerX, y: fieldHeight - 130 },
      'MED-R': { x: centerX + 80, y: fieldHeight - 130 },
      'DEL-L': { x: centerX - 60, y: fieldHeight - 180 },
      'DEL-C': { x: centerX, y: fieldHeight - 180 },
      'DEL-R': { x: centerX + 60, y: fieldHeight - 180 },
      
      // Away team (top)
      'POR-AWAY': { x: centerX, y: 30 },
      'DEF-L-AWAY': { x: centerX - 80, y: 80 },
      'DEF-LC-AWAY': { x: centerX - 40, y: 80 },
      'DEF-RC-AWAY': { x: centerX + 40, y: 80 },
      'DEF-R-AWAY': { x: centerX + 80, y: 80 },
      'MED-L-AWAY': { x: centerX - 80, y: 130 },
      'MED-C-AWAY': { x: centerX, y: 130 },
      'MED-R-AWAY': { x: centerX + 80, y: 130 },
      'DEL-L-AWAY': { x: centerX - 60, y: 180 },
      'DEL-C-AWAY': { x: centerX, y: 180 },
      'DEL-R-AWAY': { x: centerX + 60, y: 180 }
    }
    
    return positions[`${position}${isHome ? '' : '-AWAY'}`] || { x: centerX, y: centerY }
  }

  const renderPlayer = (player, isHome = true) => {
    const position = getPositionStyle(player.position, isHome)
    
    return (
      <motion.div
        key={`${isHome ? 'home' : 'away'}-${player.number}`}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 + player.number * 0.05 }}
        className="absolute cursor-pointer group"
        style={{
          left: `${position.x - 20}px`,
          top: `${position.y - 20}px`,
          width: '40px',
          height: '40px'
        }}
      >
        <div className={`w-full h-full rounded-full flex items-center justify-center text-white font-bold text-xs transition-all duration-200 ${
          isHome 
            ? 'bg-gradient-to-br from-neon-green to-green-500 group-hover:scale-110' 
            : 'bg-gradient-to-br from-electric-blue to-blue-500 group-hover:scale-110'
        }`}>
          {player.number}
        </div>
        
        {/* Tooltip */}
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
          <div className="font-medium">{player.name}</div>
          <div className="text-white/60">{player.position}</div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Away Team */}
      {!compact && (
        <div className="text-center">
          <h3 className="font-bold text-white mb-2">{awayTeam}</h3>
        </div>
      )}
      
      {/* Field */}
      <div className="relative">
        <div 
          className={`relative bg-gradient-to-b from-green-900/50 to-green-800/50 border-2 border-white/20 rounded-lg overflow-hidden ${
            compact ? 'w-[300px] h-[200px]' : 'w-[400px] h-[250px]'
          }`}
        >
          {/* Field Lines */}
          <div className="absolute inset-0">
            {/* Center line */}
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/30"></div>
            
            {/* Center circle */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 border-2 border-white/30 rounded-full"></div>
            
            {/* Penalty areas */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-24 h-12 border-2 border-white/30 border-t-0 rounded-b-lg"></div>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-12 border-2 border-white/30 border-b-0 rounded-t-lg"></div>
            
            {/* Goals */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-8 h-2 bg-white/50"></div>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-2 bg-white/50"></div>
          </div>
          
          {/* Players */}
          {awayLineup.map(player => renderPlayer(player, false))}
          {homeLineup.map(player => renderPlayer(player, true))}
        </div>
      </div>
      
      {/* Home Team */}
      <div className="text-center">
        <h3 className="font-bold text-white mb-2">{homeTeam}</h3>
      </div>
      
      {/* Legend */}
      {compact && (
        <div className="flex items-center justify-center space-x-4 text-xs text-white/60">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gradient-to-br from-electric-blue to-blue-500 rounded-full"></div>
            <span>{awayTeam}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gradient-to-br from-neon-green to-green-500 rounded-full"></div>
            <span>{homeTeam}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default LineupField
