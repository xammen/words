import { motion, AnimatePresence } from 'framer-motion'
import type { CorrectionResult } from '../types/session'

interface Props {
  results: CorrectionResult[]
  onReveal: (participantId: string) => void
  onRevealAll: () => void
}

export function Leaderboard({ results, onReveal, onRevealAll }: Props) {
  // Sort by score descending
  const sorted = [...results].sort((a, b) => b.score - a.score)
  const allRevealed = results.every(r => r.revealed)

  return (
    <motion.div 
      className="space-y-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Classement</h2>
        {!allRevealed && (
          <motion.button
            onClick={onRevealAll}
            className="px-4 py-2 bg-white text-black rounded-lg font-semibold"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Révéler tout
          </motion.button>
        )}
      </div>
      
      <AnimatePresence>
        {sorted.map((result, index) => (
          <motion.div
            key={result.participantId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg"
          >
            <div className="flex items-center gap-4">
              <span className="text-2xl font-bold text-white/50">
                #{index + 1}
              </span>
              <span className="text-xl text-white">
                {result.participantName}
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-white">
                {result.score}%
              </span>
              <span className="text-sm text-white/50">
                {result.errors.length} erreur(s)
              </span>
              
              {!result.revealed && (
                <motion.button
                  onClick={() => onReveal(result.participantId)}
                  className="px-3 py-1 bg-zinc-600 text-white rounded text-sm"
                  whileHover={{ scale: 1.05 }}
                >
                  Révéler
                </motion.button>
              )}
              {result.revealed && (
                <span className="text-green-400 text-sm">✓ Révélé</span>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      
      {results.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 text-zinc-500"
        >
          <p className="text-lg">Correction en cours...</p>
          <motion.div
            className="w-6 h-6 border-2 border-zinc-600 border-t-white rounded-full mx-auto mt-4"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          />
        </motion.div>
      )}
    </motion.div>
  )
}
