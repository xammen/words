import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [code, setCode] = useState('')
  const navigate = useNavigate()

  const handleJoin = () => {
    if (code.length === 6) {
      navigate(`/write/${code.toUpperCase()}`)
    }
  }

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

      {/* Join Modal */}
      {showJoinModal && (
        <motion.div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowJoinModal(false)}
        >
          <motion.div 
            className="bg-gray-900 p-8 rounded-2xl flex flex-col gap-6"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-white text-center">Entrez le code</h2>
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase().slice(0, 6))}
              className="text-4xl font-mono text-center tracking-[0.3em] bg-black text-white p-4 rounded-lg border-2 border-gray-700 focus:border-white outline-none uppercase w-64"
              placeholder="XXXXXX"
              autoFocus
            />
            <motion.button
              onClick={handleJoin}
              disabled={code.length !== 6}
              className="px-8 py-4 bg-white text-black text-xl font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: code.length === 6 ? 1.05 : 1 }}
              whileTap={{ scale: code.length === 6 ? 0.95 : 1 }}
            >
              Rejoindre
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
