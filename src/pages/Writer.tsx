import { motion } from 'framer-motion'
import { useParams } from 'react-router-dom'

// Placeholder for Phase 04
export default function Writer() {
  const { code } = useParams<{ code: string }>()

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-8 p-8">
      <motion.h1 
        className="text-4xl font-bold text-white"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Mode Écriture
      </motion.h1>
      
      <motion.p 
        className="text-xl text-gray-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        Session: <span className="font-mono text-white tracking-wider">{code}</span>
      </motion.p>

      <motion.div 
        className="text-gray-500 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <p>Interface d'écriture à venir (Phase 04)</p>
      </motion.div>
    </div>
  )
}
