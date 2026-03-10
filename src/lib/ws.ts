import { useState, useCallback, useRef, useEffect } from 'react'
import type { ClientMessage, ServerMessage, Session, Participant, CorrectionResult } from '../types/session'

export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [me, setMe] = useState<Participant | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)
  const [results, setResults] = useState<CorrectionResult[]>([])
  const [myResult, setMyResult] = useState<CorrectionResult | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const pendingMessageRef = useRef<ClientMessage | null>(null)

  const send = useCallback((msg: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg))
    }
  }, [])

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const msg: ServerMessage = JSON.parse(event.data)
      
      switch (msg.type) {
        case 'session-created':
          setSession(msg.session)
          // Find ourselves in participants (we're the reader)
          const reader = msg.session.participants.find(p => p.role === 'reader')
          if (reader) setMe(reader)
          break
          
        case 'joined':
          setSession(msg.session)
          setMe(msg.you)
          break
          
        case 'participant-joined':
          setSession(prev => prev ? {
            ...prev,
            participants: [...prev.participants, msg.participant]
          } : null)
          break
          
        case 'participant-left':
          setSession(prev => prev ? {
            ...prev,
            participants: prev.participants.filter(p => p.id !== msg.participantId)
          } : null)
          break
          
        case 'state-changed':
          setSession(prev => prev ? { ...prev, state: msg.state } : null)
          break
          
        case 'text-set':
          setSession(prev => prev ? { ...prev, text: msg.text } : null)
          break
          
        case 'submission-received':
          // Could track submissions here if needed
          break
        
        case 'results-ready':
          setResults(msg.results)
          break
        
        case 'result-revealed':
          setMyResult(msg.result)
          break
          
        case 'error':
          setError(msg.message)
          break
      }
    } catch (e) {
      setError('Failed to parse server message')
    }
  }, [])

  const connect = useCallback((sessionCode?: string) => {
    // Close existing connection
    if (wsRef.current) {
      wsRef.current.close()
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.host}/session/${sessionCode || 'new'}`
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
      setError(null)
      // Send pending message if any
      if (pendingMessageRef.current) {
        send(pendingMessageRef.current)
        pendingMessageRef.current = null
      }
    }

    ws.onclose = () => {
      setConnected(false)
    }

    ws.onerror = () => {
      setError('Connection error')
      setConnected(false)
    }

    ws.onmessage = handleMessage
  }, [handleMessage, send])

  const createSession = useCallback((name: string) => {
    pendingMessageRef.current = { type: 'create', name }
    connect('new')
  }, [connect])

  const joinSession = useCallback((code: string, name: string) => {
    pendingMessageRef.current = { type: 'join', code, name }
    connect(code)
  }, [connect])

  const setText = useCallback((text: string) => {
    send({ type: 'set-text', text })
  }, [send])

  const startSession = useCallback(() => {
    send({ type: 'start' })
  }, [send])

  const finishSession = useCallback(() => {
    send({ type: 'finish' })
  }, [send])

  const submitText = useCallback((text: string) => {
    send({ type: 'submit', text })
  }, [send])

  const revealResult = useCallback((participantId: string) => {
    send({ type: 'reveal-result', participantId })
  }, [send])

  const revealAll = useCallback(() => {
    send({ type: 'reveal-all' })
  }, [send])

  const disconnect = useCallback(() => {
    wsRef.current?.close()
    wsRef.current = null
    setSession(null)
    setMe(null)
    setConnected(false)
    setResults([])
    setMyResult(null)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      wsRef.current?.close()
    }
  }, [])

  return {
    // State
    session,
    me,
    error,
    connected,
    results,
    myResult,
    
    // Actions
    createSession,
    joinSession,
    setText,
    startSession,
    finishSession,
    submitText,
    revealResult,
    revealAll,
    disconnect,
  }
}
