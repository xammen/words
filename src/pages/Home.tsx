import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { JoinModal } from '../components/JoinModal'

export default function Home() {
  const [showJoinModal, setShowJoinModal] = useState(false)

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-12 p-8">
      <motion.h1 
        className="text-7xl font-bold text-white tracking-tight"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Dictt
      </motion.h1>
      
      <div className="flex gap-6">
        <Link to="/read">
          <motion.button
            className="px-8 py-4 bg-white text-black text-xl font-semibold rounded-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Créer une dictée
          </motion.button>
        </Link>
        
        <motion.button
          onClick={() => setShowJoinModal(true)}
          className="px-8 py-4 bg-transparent border-2 border-white text-white text-xl font-semibold rounded-lg"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Rejoindre
        </motion.button>
      </div>

      <JoinModal 
        isOpen={showJoinModal} 
        onClose={() => setShowJoinModal(false)} 
      />
    </div>
  )
}
