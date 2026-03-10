import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { StatusBar } from '../components/StatusBar'
import { WritingArea } from '../components/WritingArea'
import { Results } from '../components/Results'
import { useSession } from '../lib/ws'
import { fadeIn, scaleIn } from '../lib/animations'

export default function Writer() {
  const { code } = useParams<{ code: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const name = searchParams.get('name') || 'Anonyme'
  
  const { session, error, connected, myResult, joinSession, submitText, disconnect } = useSession()
  const [text, setText] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const previousStateRef = useRef(session?.state)
  
  // Join session on mount
  useEffect(() => {
    if (code) {
      joinSession(code, name)
    }
    
    return () => {
      disconnect()
    }
  }, [code, name, joinSession, disconnect])
  
  // Auto-submit when session finishes
  useEffect(() => {
    if (
      session?.state === 'finished' && 
      previousStateRef.current !== 'finished' && 
      !hasSubmitted &&
      text.trim()
    ) {
      submitText(text)
      setHasSubmitted(true)
    }
    previousStateRef.current = session?.state
  }, [session?.state, text, hasSubmitted, submitText])
  
  // Handle errors (session not found, etc.)
  useEffect(() => {
    if (error) {
      // Give user a moment to see the error before redirect
      const timer = setTimeout(() => {
        navigate('/')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [error, navigate])
  
  const state = session?.state || 'waiting'
  const disabled = state === 'waiting' || state === 'finished'

  // Error state
  if (error) {
    return (
      <motion.div 
        className="min-h-screen bg-black flex flex-col items-center justify-center gap-6 p-4 md:p-8"
        {...fadeIn}
      >
        <motion.div
          {...scaleIn}
          className="text-center"
        >
          <div className="text-5xl md:text-6xl mb-4">😕</div>
          <h2 className="text-xl md:text-2xl text-white font-bold mb-2">Erreur</h2>
          <p className="text-zinc-400 mb-4 text-sm md:text-base">{error}</p>
          <p className="text-zinc-500 text-xs md:text-sm">Redirection vers l'accueil...</p>
        </motion.div>
      </motion.div>
    )
  }
  
  // Connecting state
  if (!connected && !session) {
    return (
      <motion.div 
        className="min-h-screen bg-black flex flex-col items-center justify-center gap-6 p-4 md:p-8"
        {...fadeIn}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <motion.div
            className="w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          />
          <p className="text-white text-base md:text-lg">Connexion à la session...</p>
          <p className="text-zinc-500 font-mono mt-2">{code}</p>
        </motion.div>
      </motion.div>
    )
  }

  // Show results when revealed
  if (myResult) {
    return (
      <motion.div 
        className="min-h-screen bg-black flex flex-col items-center justify-center p-4 md:p-8"
        {...fadeIn}
      >
        <Results result={myResult} />
      </motion.div>
    )
  }

  return (
    <motion.div 
      className="min-h-screen bg-black flex flex-col"
      {...fadeIn}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
        >
          <StatusBar state={state} />
        </motion.div>
      </AnimatePresence>
      
      <motion.div 
        className="mt-12 md:mt-16 px-4 text-center text-zinc-500 text-sm md:text-base"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        Session: <span className="font-mono text-zinc-400">{code}</span>
        <span className="mx-2">•</span>
        {name}
        {!connected && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="ml-2 text-yellow-500"
          >
            (reconnexion...)
          </motion.span>
        )}
      </motion.div>
      
      <WritingArea 
        value={text}
        onChange={setText}
        disabled={disabled}
      />
      
      {/* Waiting for results */}
      <AnimatePresence>
        {hasSubmitted && state === 'finished' && !myResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-4 md:bottom-8 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 bg-zinc-800 border border-zinc-700 text-zinc-300 px-4 md:px-6 py-3 rounded-lg flex items-center justify-center gap-3 text-sm md:text-base"
          >
            <motion.div
              className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            />
            En attente de la correction...
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
