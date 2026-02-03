'use client'

import { motion, AnimatePresence } from 'framer-motion'

interface LettuceDisplayProps {
  relayLed: boolean
  relayPump: boolean
  relayFan: boolean
}

export default function LettuceDisplay({ relayLed, relayPump, relayFan }: LettuceDisplayProps) {
  return (
    <div className="flex justify-center items-center my-8 relative min-h-[320px]">
      {/* Sun/Light Effect */}
      <AnimatePresence>
        {relayLed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute -top-8 text-7xl animate-glow"
          >
            ☀️
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wind Effect */}
      <AnimatePresence>
        {relayFan && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="absolute right-0 md:right-20 top-1/2 -translate-y-1/2"
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
              className="text-5xl inline-block"
            >
              🌀
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Water Drops */}
      <AnimatePresence>
        {relayPump && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-0 left-1/2 -translate-x-1/2 flex gap-4"
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                animate={{
                  y: [0, 80],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
                className="text-3xl"
              >
                💧
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lettuce */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="relative"
      >
        {/* SVG Lettuce */}
        <svg width="280" height="280" viewBox="0 0 200 200" className="drop-shadow-2xl">
          {/* Pot */}
          <path
            d="M50 130 L60 180 L140 180 L150 130 Z"
            fill="#c67c4e"
            stroke="#8d5a3c"
            strokeWidth="2"
          />
          <ellipse cx="100" cy="130" rx="50" ry="10" fill="#d68b5a" />
          
          {/* Soil */}
          <ellipse cx="100" cy="130" rx="45" ry="8" fill="#5d4037" />
          
          {/* Lettuce Leaves */}
          <g transform="translate(100, 100)">
            {/* Back leaves */}
            <motion.path
              d="M-30 0 Q-50 -40 -20 -60 Q10 -80 20 -50 Q30 -20 0 0 Z"
              fill="#66bb6a"
              animate={relayFan ? { rotate: [-5, 5, -5] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
            <motion.path
              d="M30 0 Q50 -40 20 -60 Q-10 -80 -20 -50 Q-30 -20 0 0 Z"
              fill="#81c784"
              animate={relayFan ? { rotate: [5, -5, 5] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
            
            {/* Middle leaves */}
            <motion.path
              d="M-20 10 Q-40 -20 -15 -45 Q5 -60 15 -35 Q25 -10 0 10 Z"
              fill="#4caf50"
              animate={relayFan ? { rotate: [-3, 3, -3] } : {}}
              transition={{ duration: 0.6, repeat: Infinity }}
            />
            <motion.path
              d="M20 10 Q40 -20 15 -45 Q-5 -60 -15 -35 Q-25 -10 0 10 Z"
              fill="#66bb6a"
              animate={relayFan ? { rotate: [3, -3, 3] } : {}}
              transition={{ duration: 0.6, repeat: Infinity }}
            />
            
            {/* Front leaves */}
            <path
              d="M0 15 Q-25 -5 -10 -30 Q5 -45 10 -25 Q15 -5 0 15 Z"
              fill="#81c784"
            />
            <path
              d="M5 15 Q30 -5 15 -30 Q0 -45 -5 -25 Q-10 -5 5 15 Z"
              fill="#a5d6a7"
            />
          </g>
          
          {/* Face */}
          <g transform="translate(100, 85)">
            {/* Eyes */}
            <circle cx="-12" cy="0" r="4" fill="#333" />
            <circle cx="12" cy="0" r="4" fill="#333" />
            <circle cx="-10" cy="-2" r="1.5" fill="#fff" />
            <circle cx="14" cy="-2" r="1.5" fill="#fff" />
            
            {/* Blush */}
            <ellipse cx="-22" cy="8" rx="6" ry="4" fill="#ffcdd2" opacity="0.7" />
            <ellipse cx="22" cy="8" rx="6" ry="4" fill="#ffcdd2" opacity="0.7" />
            
            {/* Smile */}
            <path
              d="M-8 12 Q0 20 8 12"
              stroke="#333"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </g>
          
          {/* Pot Face */}
          <g transform="translate(100, 160)">
            <circle cx="-10" cy="0" r="2" fill="#5d4037" />
            <circle cx="10" cy="0" r="2" fill="#5d4037" />
            <path
              d="M-6 6 Q0 10 6 6"
              stroke="#5d4037"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </motion.div>
    </div>
  )
}
