'use client'

import { motion } from 'framer-motion'

interface RelayBarProps {
  fan: boolean
  pump: boolean
  led: boolean
}

export default function RelayBar({ fan, pump, led }: RelayBarProps) {
  const relays = [
    { name: '팬', icon: '🌀', active: fan },
    { name: '펌프', icon: '💧', active: pump },
    { name: 'LED', icon: '💡', active: led },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mt-8 shadow-lg"
    >
      <div className="flex justify-around items-center">
        {relays.map((relay, index) => (
          <div key={relay.name} className="flex items-center">
            {index > 0 && <div className="w-px h-12 bg-gray-300 mx-4" />}
            <div className="text-center">
              <motion.div
                animate={relay.active ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.5, repeat: relay.active ? Infinity : 0 }}
                className="text-3xl mb-1"
              >
                {relay.icon}
              </motion.div>
              <div className="text-sm text-gray-600">{relay.name}</div>
              <motion.div
                className={`font-bold text-lg ${relay.active ? 'text-green-500' : 'text-gray-400'}`}
                animate={relay.active ? { opacity: [1, 0.7, 1] } : {}}
                transition={{ duration: 1, repeat: relay.active ? Infinity : 0 }}
              >
                {relay.active ? 'ON' : 'OFF'}
              </motion.div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
