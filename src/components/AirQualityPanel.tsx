'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

interface AirQualityPanelProps {
  pm1: number | null
  pm25: number | null
  pm10: number | null
  voc: number | null
  failures: number
}

export default function AirQualityPanel({ pm1, pm25, pm10, voc, failures }: AirQualityPanelProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="mt-8">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-center text-green-700 font-medium py-2 hover:text-green-800 transition-colors"
      >
        📊 상세 공기질 데이터 {isOpen ? '닫기' : '보기'}
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 mt-2 shadow-lg">
              <div className="grid grid-cols-3 md:grid-cols-5 gap-4 text-center">
                <div>
                  <div className="text-sm text-gray-500">PM1.0</div>
                  <div className="font-bold text-lg">{pm1 !== null ? `${pm1} µg/m³` : '--'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">PM2.5</div>
                  <div className="font-bold text-lg">{pm25 !== null ? `${pm25} µg/m³` : '--'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">PM10</div>
                  <div className="font-bold text-lg">{pm10 !== null ? `${pm10} µg/m³` : '--'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">VOC 레벨</div>
                  <div className="font-bold text-lg">{voc !== null ? voc : '--'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">연속 실패</div>
                  <div className={`font-bold text-lg ${failures > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {failures}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
