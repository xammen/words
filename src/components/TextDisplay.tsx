import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

export function TextDisplay({ text, isActive }: { text: string; isActive: boolean }) {
  const [visibleWords, setVisibleWords] = useState(0)
  const words = text.split(' ').filter(w => w)
  
  useEffect(() => {
    if (!isActive) return
    
    // Reset on start
    setVisibleWords(0)
    
    const interval = setInterval(() => {
      setVisibleWords(v => {
        if (v >= words.length) {
          clearInterval(interval)
          return v
        }
        return v + 1
      })
    }, 800) // ~75 mots/min
    
    return () => clearInterval(interval)
  }, [isActive, words.length])

  // Show all words when finished (not active but has words)
  const displayCount = isActive ? visibleWords : words.length
  
  return (
    <div className="text-4xl text-white leading-relaxed max-w-4xl">
      {words.slice(0, displayCount).map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="inline-block mr-3"
        >
          {word}
        </motion.span>
      ))}
      {isActive && visibleWords < words.length && (
        <motion.span 
          className="inline-block text-gray-500"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          |
        </motion.span>
      )}
    </div>
  )
}
