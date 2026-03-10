import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function JoinModal({ isOpen, onClose }: Props) {
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const navigate = useNavigate()
  
  const handleJoin = () => {
    if (code.length === 6 && name.trim()) {
      navigate(`/write/${code.toUpperCase()}?name=${encodeURIComponent(name)}`)
    }
  }
  
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-zinc-900 p-8 rounded-2xl max-w-md w-full"
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Rejoindre</h2>
            
            <input
              type="text"
              placeholder="Ton prénom"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full p-4 bg-zinc-800 text-white text-xl rounded-lg mb-4 outline-none focus:ring-2 focus:ring-white/20"
            />
            
            <input
              type="text"
              placeholder="CODE"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase().slice(0, 6))}
              className="w-full p-4 bg-zinc-800 text-white text-3xl font-mono text-center tracking-[0.3em] rounded-lg mb-6 outline-none focus:ring-2 focus:ring-white/20"
              maxLength={6}
            />
            
            <motion.button
              onClick={handleJoin}
              disabled={code.length !== 6 || !name.trim()}
              className="w-full p-4 bg-white text-black text-xl font-semibold rounded-lg disabled:opacity-50"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Rejoindre
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
