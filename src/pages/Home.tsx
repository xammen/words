import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { JoinModal } from '../components/JoinModal'
import { fadeIn, slideUp, buttonHover } from '../lib/animations'

export default function Home() {
  const [showJoinModal, setShowJoinModal] = useState(false)

  return (
    <motion.div 
      className="min-h-screen bg-black flex flex-col items-center justify-center gap-8 md:gap-12 p-4 md:p-8"
      {...fadeIn}
    >
      <motion.h1 
        className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight"
        {...slideUp}
      >
        Dictt
      </motion.h1>
      
      <motion.div 
        className="flex flex-col md:flex-row gap-4 md:gap-6 w-full md:w-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Link to="/read" className="w-full md:w-auto">
          <motion.button
            className="w-full md:w-auto px-8 py-4 bg-white text-black text-lg md:text-xl font-semibold rounded-lg min-h-[48px]"
            {...buttonHover}
          >
            Créer une dictée
          </motion.button>
        </Link>
        
        <motion.button
          onClick={() => setShowJoinModal(true)}
          className="w-full md:w-auto px-8 py-4 bg-transparent border-2 border-white text-white text-lg md:text-xl font-semibold rounded-lg min-h-[48px]"
          {...buttonHover}
        >
          Rejoindre
        </motion.button>
      </motion.div>

      <JoinModal 
        isOpen={showJoinModal} 
        onClose={() => setShowJoinModal(false)} 
      />
    </motion.div>
  )
}
