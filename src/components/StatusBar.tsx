import { motion } from 'framer-motion'
import type { SessionState } from '../types/session'

const stateLabels: Record<SessionState, string> = {
  waiting: 'En attente du lecteur...',
  active: 'Dictée en cours — écrivez !',
  finished: 'Terminé !'
}

const stateColors: Record<SessionState, string> = {
  waiting: 'bg-yellow-500',
  active: 'bg-green-500',
  finished: 'bg-red-500'
}

export function StatusBar({ state }: { state: SessionState }) {
  return (
    <motion.div 
      className="fixed top-0 left-0 right-0 p-4 flex items-center justify-center gap-3"
      initial={{ y: -50 }}
      animate={{ y: 0 }}
    >
      <motion.div 
        className={`w-3 h-3 rounded-full ${stateColors[state]}`}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
      />
      <span className="text-white text-lg">{stateLabels[state]}</span>
    </motion.div>
  )
}
