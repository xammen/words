import { motion } from 'framer-motion'

export default function App() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <motion.h1 
        className="text-6xl font-bold text-white"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        Dictt
      </motion.h1>
    </div>
  )
}
