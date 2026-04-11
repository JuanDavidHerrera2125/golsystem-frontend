import React from 'react'
import { motion } from 'framer-motion'
import { ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react'

const Table = ({ 
  columns = [], 
  data = [], 
  loading = false,
  onSort,
  sortColumn,
  sortDirection,
  actions = [],
  className = ''
}) => {
  const handleSort = (column) => {
    if (column.sortable === false) return
    
    const newDirection = sortColumn === column.key && sortDirection === 'asc' ? 'desc' : 'asc'
    onSort?.(column.key, newDirection)
  }

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full">
        {/* Header */}
        <thead>
          <tr className="border-b border-white/10">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 text-left text-sm font-medium text-white/80 ${column.sortable !== false ? 'cursor-pointer hover:text-white' : ''}`}
                onClick={() => handleSort(column)}
              >
                <div className="flex items-center space-x-2">
                  <span>{column.title}</span>
                  {column.sortable !== false && (
                    <div className="flex flex-col">
                      {sortColumn === column.key ? (
                        sortDirection === 'asc' ? (
                          <ChevronUp className="w-3 h-3 text-neon-green" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-neon-green" />
                        )
                      ) : (
                        <div className="flex flex-col opacity-40">
                          <ChevronUp className="w-3 h-3" />
                          <ChevronDown className="w-3 h-3 -mt-1" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </th>
            ))}
            {actions.length > 0 && (
              <th className="px-4 py-3 text-right text-sm font-medium text-white/80">
                Acciones
              </th>
            )}
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length + (actions.length > 0 ? 1 : 0)} className="px-4 py-8 text-center">
                <div className="flex items-center justify-center space-x-2 text-white/60">
                  <div className="w-4 h-4 border-2 border-neon-green border-t-transparent rounded-full animate-spin"></div>
                  <span>Cargando...</span>
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (actions.length > 0 ? 1 : 0)} className="px-4 py-8 text-center text-white/60">
                No hay datos disponibles
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <motion.tr
                key={row.id || index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="border-b border-white/5 hover:bg-white/5 transition-colors"
              >
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3 text-sm text-white/80">
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
                {actions.length > 0 && (
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {actions.map((action, actionIndex) => (
                        <motion.button
                          key={actionIndex}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => action.onClick?.(row)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            action.variant === 'danger' 
                              ? 'text-red-400 hover:bg-red-400/20' 
                              : 'text-white/60 hover:text-white hover:bg-white/10'
                          }`}
                          title={action.label}
                        >
                          <action.icon className="w-4 h-4" />
                        </motion.button>
                      ))}
                    </div>
                  </td>
                )}
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default Table
