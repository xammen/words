import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { scaleIn, buttonHover } from '../lib/animations'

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
          className="fixed inset-0 bg-black/80 md:bg-black/80 flex items-center justify-center p-0 md:p-4"
          onClick={onClose}
        >
          <motion.div
            {...scaleIn}
            className="bg-zinc-900 md:bg-zinc-900 p-6 md:p-8 rounded-none md:rounded-2xl w-full h-full md:h-auto md:max-w-md flex flex-col justify-center"
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-xl md:text-2xl font-bold text-white mb-6 text-center md:text-left">Rejoindre</h2>
            
            <input
              type="text"
              placeholder="Ton prénom"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full p-4 bg-zinc-800 text-white text-lg md:text-xl rounded-lg mb-4 outline-none focus:ring-2 focus:ring-white/20 min-h-[48px]"
            />
            
            <input
              type="text"
              placeholder="CODE"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase().slice(0, 6))}
              className="w-full p-4 bg-zinc-800 text-white text-2xl md:text-3xl font-mono text-center tracking-[0.3em] rounded-lg mb-6 outline-none focus:ring-2 focus:ring-white/20 min-h-[56px]"
              maxLength={6}
            />
            
            <motion.button
              onClick={handleJoin}
              disabled={code.length !== 6 || !name.trim()}
              className="w-full p-4 bg-white text-black text-lg md:text-xl font-semibold rounded-lg disabled:opacity-50 min-h-[48px]"
              {...buttonHover}
            >
              Rejoindre
            </motion.button>
            
            <motion.button
              onClick={onClose}
              className="w-full p-4 text-zinc-400 text-base mt-4 md:hidden min-h-[48px]"
              {...buttonHover}
            >
              Annuler
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
