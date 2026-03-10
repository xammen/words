import { motion } from 'framer-motion'
import { useParams, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { StatusBar } from '../components/StatusBar'
import { WritingArea } from '../components/WritingArea'
import type { SessionState } from '../types/session'

export default function Writer() {
  const { code } = useParams<{ code: string }>()
  const [searchParams] = useSearchParams()
  const name = searchParams.get('name') || 'Anonyme'
  
  // Placeholder state - will be replaced by WebSocket in Task 3
  const [text, setText] = useState('')
  const [state] = useState<SessionState>('waiting')
  const disabled = state === 'waiting' || state === 'finished'

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <StatusBar state={state} />
      
      <motion.div 
        className="mt-16 px-4 text-center text-zinc-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        Session: <span className="font-mono text-zinc-400">{code}</span>
        <span className="mx-2">•</span>
        {name}
      </motion.div>
      
      <WritingArea 
        value={text}
        onChange={setText}
        disabled={disabled}
      />
    </div>
  )
}
