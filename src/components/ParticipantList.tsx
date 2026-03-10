import { motion, AnimatePresence } from 'framer-motion'
import type { Participant } from '../types/session'

export function ParticipantList({ participants }: { participants: Participant[] }) {
  return (
    <div className="space-y-2">
      <p className="text-gray-400 text-sm">
        {participants.length} participant{participants.length !== 1 ? 's' : ''}
      </p>
      <AnimatePresence>
        {participants.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="text-white text-lg"
          >
            {p.name}
          </motion.div>
        ))}
      </AnimatePresence>
      {participants.length === 0 && (
        <p className="text-gray-600 text-sm italic">
          En attente de participants...
        </p>
      )}
    </div>
  )
}
