import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useSession } from '../lib/ws'
import { SessionCode } from '../components/SessionCode'
import { ParticipantList } from '../components/ParticipantList'
import { TextDisplay } from '../components/TextDisplay'
import { Leaderboard } from '../components/Leaderboard'

type ReaderState = 'name' | 'setup' | 'active' | 'finished'

export default function Reader() {
  const [localState, setLocalState] = useState<ReaderState>('name')
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  
  const { 
    session, 
    connected, 
    error, 
    results,
    createSession, 
    setText: sendText, 
    startSession, 
    finishSession,
    revealResult,
    revealAll
  } = useSession()

  // Sync local state with session state
  useEffect(() => {
    if (session) {
      if (session.state === 'active') {
        setLocalState('active')
      } else if (session.state === 'finished') {
        setLocalState('finished')
      }
    }
  }, [session?.state])

  const handleCreateSession = () => {
    if (name.trim()) {
      createSession(name.trim())
      setLocalState('setup')
    }
  }

  const handleStart = () => {
    if (text.trim()) {
      sendText(text.trim())
      startSession()
    }
  }

  const handleFinish = () => {
    finishSession()
  }

  const writers = session?.participants.filter(p => p.role === 'writer') || []

  // Name input state
  if (localState === 'name') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-8 p-8">
        <motion.h1 
          className="text-4xl font-bold text-white"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Créer une dictée
        </motion.h1>
        
        <motion.input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Votre nom"
          className="text-2xl text-center bg-gray-900 text-white p-4 rounded-lg border-2 border-gray-700 focus:border-white outline-none w-80"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          autoFocus
          onKeyDown={e => e.key === 'Enter' && handleCreateSession()}
        />
        
        <motion.button
          onClick={handleCreateSession}
          disabled={!name.trim()}
          className="px-8 py-4 bg-white text-black text-xl font-semibold rounded-lg disabled:opacity-50"
          whileHover={{ scale: name.trim() ? 1.05 : 1 }}
          whileTap={{ scale: name.trim() ? 0.95 : 1 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          Créer la session
        </motion.button>
      </div>
    )
  }

  // Main interface (setup, active, finished)
  return (
    <div className="min-h-screen bg-black flex">
      {/* Sidebar */}
      <motion.aside 
        className="w-80 border-r border-gray-800 p-6 flex flex-col gap-8"
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        {/* Session Code */}
        {session && <SessionCode code={session.code} />}
        
        {/* Connection status */}
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-gray-400 text-sm">
            {connected ? 'Connecté' : 'Déconnecté'}
          </span>
        </div>

        {/* Participants */}
        <ParticipantList participants={writers} />

        {/* Error display */}
        {error && (
          <motion.div 
            className="text-red-500 text-sm p-3 bg-red-500/10 rounded-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.div>
        )}

        {/* Controls */}
        <div className="mt-auto flex flex-col gap-4">
          {localState === 'setup' && (
            <motion.button
              onClick={handleStart}
              disabled={!text.trim() || writers.length === 0}
              className="w-full py-4 bg-green-600 text-white text-lg font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: text.trim() && writers.length > 0 ? 1.02 : 1 }}
              whileTap={{ scale: text.trim() && writers.length > 0 ? 0.98 : 1 }}
            >
              Commencer
            </motion.button>
          )}
          
          {localState === 'active' && (
            <motion.button
              onClick={handleFinish}
              className="w-full py-4 bg-red-600 text-white text-lg font-semibold rounded-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Terminer
            </motion.button>
          )}
          
          {localState === 'finished' && (
            <motion.div 
              className="text-center text-white text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              Dictée terminée
            </motion.div>
          )}
        </div>
      </motion.aside>

      {/* Main content */}
      <main className="flex-1 p-12 flex flex-col">
        {localState === 'setup' && (
          <motion.div 
            className="flex-1 flex flex-col gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <label className="text-gray-400 text-lg">
              Texte de la dictée
            </label>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Entrez le texte que les participants devront écrire..."
              className="flex-1 bg-gray-900 text-white text-xl p-6 rounded-lg border-2 border-gray-700 focus:border-white outline-none resize-none leading-relaxed"
              autoFocus
            />
            <p className="text-gray-500 text-sm">
              {text.split(/\s+/).filter(w => w).length} mots
            </p>
          </motion.div>
        )}

        {localState === 'active' && (
          <motion.div 
            className="flex-1 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <TextDisplay text={text} isActive={true} />
          </motion.div>
        )}

        {localState === 'finished' && (
          <motion.div 
            className="flex-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Leaderboard 
              results={results}
              onReveal={revealResult}
              onRevealAll={revealAll}
            />
          </motion.div>
        )}
      </main>
    </div>
  )
}
