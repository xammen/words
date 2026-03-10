import { motion } from 'framer-motion'
import type { CorrectionResult } from '../types/session'

export function Results({ result }: { result: CorrectionResult }) {
  const scoreColor = result.score >= 80 ? 'text-green-400' : 
                    result.score >= 50 ? 'text-yellow-400' : 'text-red-400'

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="text-center space-y-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.2 }}
      >
        <p className="text-gray-400 text-lg mb-2">Ton score</p>
        <p className={`text-8xl font-bold ${scoreColor}`}>
          {result.score}%
        </p>
      </motion.div>
      
      {result.errors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-left max-w-md mx-auto"
        >
          <p className="text-gray-400 mb-3">
            {result.errors.length} erreur(s):
          </p>
          <ul className="space-y-2">
            {result.errors.slice(0, 5).map((err, i) => (
              <li key={i} className="text-white">
                <span className="text-red-400 line-through">{err.word}</span>
                {' → '}
                <span className="text-green-400">{err.expected}</span>
              </li>
            ))}
            {result.errors.length > 5 && (
              <li className="text-gray-500">
                +{result.errors.length - 5} autres...
              </li>
            )}
          </ul>
        </motion.div>
      )}
      
      {result.errors.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-green-400 text-xl"
        >
          Parfait ! Aucune erreur !
        </motion.div>
      )}
    </motion.div>
  )
}
