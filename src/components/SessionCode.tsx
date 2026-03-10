import { motion } from 'framer-motion'

export function SessionCode({ code }: { code: string }) {
  return (
    <motion.div 
      className="text-center"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <p className="text-gray-400 text-sm uppercase tracking-widest mb-2">
        Code session
      </p>
      <p className="text-6xl font-mono font-bold text-white tracking-[0.3em]">
        {code}
      </p>
    </motion.div>
  )
}
