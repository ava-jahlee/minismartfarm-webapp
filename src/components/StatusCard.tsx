'use client'

import { motion } from 'framer-motion'

interface StatusCardProps {
  icon: string
  label: string
  value: string
  subValue?: string
  status?: 'normal' | 'warning' | 'danger'
}

export default function StatusCard({ icon, label, value, subValue, status = 'normal' }: StatusCardProps) {
  const statusColors = {
    normal: 'text-green-500',
    warning: 'text-yellow-500',
    danger: 'text-red-500',
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
    >
      <div className="text-4xl mb-2">{icon}</div>
      <div className="text-sm text-gray-500 mb-1">{label}</div>
      <div className="text-2xl md:text-3xl font-bold text-gray-800">{value}</div>
      {subValue && (
        <div className={`text-sm mt-1 font-medium ${statusColors[status]}`}>
          {subValue}
        </div>
      )}
    </motion.div>
  )
}
