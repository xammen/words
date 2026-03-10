export interface Env {
  SESSIONS: DurableObjectNamespace
}

// Types (duplicated from frontend for worker isolation)
type Role = 'reader' | 'writer'
type SessionState = 'waiting' | 'active' | 'finished'

interface Participant {
  id: string
  name: string
  role: Role
  joinedAt: number
}

interface Session {
  code: string
  state: SessionState
  text: string
  participants: Participant[]
  createdAt: number
}

type ClientMessage = 
  | { type: 'create'; name: string }
  | { type: 'join'; code: string; name: string }
  | { type: 'set-text'; text: string }
  | { type: 'start' }
  | { type: 'finish' }
  | { type: 'submit'; text: string }
  | { type: 'reveal-result'; participantId: string }
  | { type: 'reveal-all' }

type ServerMessage =
  | { type: 'session-created'; code: string; session: Session }
  | { type: 'joined'; session: Session; you: Participant }
  | { type: 'participant-joined'; participant: Participant }
  | { type: 'participant-left'; participantId: string }
  | { type: 'state-changed'; state: SessionState }
  | { type: 'text-set'; text: string }
  | { type: 'submission-received'; participantId: string }
  | { type: 'results-ready'; results: CorrectionResult[] }
  | { type: 'result-revealed'; result: CorrectionResult }
  | { type: 'error'; message: string }

interface CorrectionError {
  word: string
  expected: string
  type: 'spelling' | 'grammar' | 'accent' | 'punctuation'
  position: number
}

interface CorrectionResult {
  participantId: string
  participantName: string
  score: number
  errors: CorrectionError[]
  revealed: boolean
}

interface ConnectedClient {
  ws: WebSocket
  participant: Participant
}

// Generate 6-char code without ambiguous chars (O/0/I/1)
function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

// Compare texts and calculate correction result
function compareTexts(
  original: string, 
  submitted: string, 
  participantId: string, 
  participantName: string
): CorrectionResult {
  // Normalize: lowercase, remove punctuation for comparison
  const normalize = (s: string) => s.toLowerCase().replace(/[.,!?;:'"]/g, '')
  const originalWords = original.split(/\s+/).filter(w => w.length > 0)
  const submittedWords = submitted.split(/\s+/).filter(w => w.length > 0)
  
  const errors: CorrectionError[] = []
  let correctCount = 0
  
  // Simple word-by-word comparison
  const maxLen = Math.max(originalWords.length, submittedWords.length)
  
  for (let i = 0; i < maxLen; i++) {
    const expected = originalWords[i] || ''
    const actual = submittedWords[i] || ''
    
    if (normalize(expected) === normalize(actual)) {
      if (expected) correctCount++
    } else if (!expected) {
      // Extra word added
      errors.push({
        word: actual,
        expected: '(rien)',
        type: 'spelling',
        position: i
      })
    } else if (!actual) {
      // Word missing
      errors.push({
        word: '(manquant)',
        expected: expected,
        type: 'spelling',
        position: i
      })
    } else {
      // Wrong word - detect error type
      const expectedNorm = normalize(expected)
      const actualNorm = normalize(actual)
      
      // Check if it's an accent error
      const removeAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      const isAccentError = removeAccents(actualNorm) === removeAccents(expectedNorm) && actualNorm !== expectedNorm
      
      errors.push({
        word: actual,
        expected: expected,
        type: isAccentError ? 'accent' : 'spelling',
        position: i
      })
    }
  }
  
  // Calculate score (percentage of correct words)
  const totalWords = originalWords.length || 1
  const score = Math.round((correctCount / totalWords) * 100)
  
  return {
    participantId,
    participantName,
    score,
    errors,
    revealed: false
  }
}

export class SessionDO {
  state: DurableObjectState
  clients: Map<WebSocket, ConnectedClient>
  sessionData: {
    code: string
    state: SessionState
    text: string
    readerId: string | null
    submissions: Map<string, string>
    results: CorrectionResult[]
    createdAt: number
  } | null

  constructor(state: DurableObjectState) {
    this.state = state
    this.clients = new Map()
    this.sessionData = null
  }

  async fetch(request: Request): Promise<Response> {
    // WebSocket upgrade
    if (request.headers.get("Upgrade") === "websocket") {
      const pair = new WebSocketPair()
      const [client, server] = Object.values(pair)
      
      this.handleSession(server)
      
      return new Response(null, {
        status: 101,
        webSocket: client,
      })
    }

    return new Response("Session DO active", { status: 200 })
  }

  handleSession(ws: WebSocket) {
    ws.accept()
    
    ws.addEventListener("message", async (event) => {
      try {
        const msg: ClientMessage = JSON.parse(event.data as string)
        await this.handleMessage(ws, msg)
      } catch (e) {
        this.send(ws, { type: 'error', message: 'Invalid message format' })
      }
    })

    ws.addEventListener("close", () => {
      this.handleDisconnect(ws)
    })
  }

  async handleMessage(ws: WebSocket, msg: ClientMessage) {
    switch (msg.type) {
      case 'create':
        await this.handleCreate(ws, msg.name)
        break
      case 'join':
        await this.handleJoin(ws, msg.code, msg.name)
        break
      case 'set-text':
        await this.handleSetText(ws, msg.text)
        break
      case 'start':
        await this.handleStart(ws)
        break
      case 'finish':
        await this.handleFinish(ws)
        break
      case 'submit':
        await this.handleSubmit(ws, msg.text)
        break
      case 'reveal-result':
        await this.handleRevealResult(ws, msg.participantId)
        break
      case 'reveal-all':
        await this.handleRevealAll(ws)
        break
    }
  }

  async handleCreate(ws: WebSocket, name: string) {
    const code = generateCode()
    const participantId = crypto.randomUUID()
    const now = Date.now()

    this.sessionData = {
      code,
      state: 'waiting',
      text: '',
      readerId: participantId,
      submissions: new Map(),
      results: [],
      createdAt: now,
    }

    const participant: Participant = {
      id: participantId,
      name,
      role: 'reader',
      joinedAt: now,
    }

    this.clients.set(ws, { ws, participant })

    const session = this.getSessionForClient(participantId)
    this.send(ws, { type: 'session-created', code, session })
  }

  async handleJoin(ws: WebSocket, code: string, name: string) {
    if (!this.sessionData) {
      this.send(ws, { type: 'error', message: 'Session not found' })
      return
    }

    if (this.sessionData.code !== code) {
      this.send(ws, { type: 'error', message: 'Invalid session code' })
      return
    }

    const participantId = crypto.randomUUID()
    const now = Date.now()

    const participant: Participant = {
      id: participantId,
      name,
      role: 'writer',
      joinedAt: now,
    }

    this.clients.set(ws, { ws, participant })

    // Notify the new participant
    const session = this.getSessionForClient(participantId)
    this.send(ws, { type: 'joined', session, you: participant })

    // Notify all other participants
    this.broadcast({ type: 'participant-joined', participant }, ws)
  }

  async handleSetText(ws: WebSocket, text: string) {
    const client = this.clients.get(ws)
    if (!client || !this.sessionData) return

    // Only reader can set text
    if (client.participant.role !== 'reader') {
      this.send(ws, { type: 'error', message: 'Only reader can set text' })
      return
    }

    this.sessionData.text = text
    
    // Confirm to reader
    this.send(ws, { type: 'text-set', text })
  }

  async handleStart(ws: WebSocket) {
    const client = this.clients.get(ws)
    if (!client || !this.sessionData) return

    // Only reader can start
    if (client.participant.role !== 'reader') {
      this.send(ws, { type: 'error', message: 'Only reader can start' })
      return
    }

    this.sessionData.state = 'active'
    this.broadcast({ type: 'state-changed', state: 'active' })
  }

  async handleFinish(ws: WebSocket) {
    const client = this.clients.get(ws)
    if (!client || !this.sessionData) return

    // Only reader can finish
    if (client.participant.role !== 'reader') {
      this.send(ws, { type: 'error', message: 'Only reader can finish' })
      return
    }

    this.sessionData.state = 'finished'
    this.broadcast({ type: 'state-changed', state: 'finished' })

    // Compute corrections after a short delay to allow last submissions
    setTimeout(() => this.computeCorrections(), 2000)
  }

  computeCorrections() {
    if (!this.sessionData) return

    const original = this.sessionData.text
    const results: CorrectionResult[] = []

    // Get participant names from connected clients
    const participantNames = new Map<string, string>()
    for (const client of this.clients.values()) {
      participantNames.set(client.participant.id, client.participant.name)
    }

    // Compare each submission with original
    for (const [participantId, submittedText] of this.sessionData.submissions) {
      const name = participantNames.get(participantId) || 'Inconnu'
      const result = compareTexts(original, submittedText, participantId, name)
      results.push(result)
    }

    // Store results
    this.sessionData.results = results

    // Send results to reader only
    this.broadcastToReaders({ type: 'results-ready', results })
  }

  async handleRevealResult(ws: WebSocket, participantId: string) {
    const client = this.clients.get(ws)
    if (!client || !this.sessionData) return

    // Only reader can reveal
    if (client.participant.role !== 'reader') {
      this.send(ws, { type: 'error', message: 'Only reader can reveal results' })
      return
    }

    // Find the result
    const result = this.sessionData.results.find(r => r.participantId === participantId)
    if (!result) return

    // Mark as revealed
    result.revealed = true

    // Send revealed result to the specific participant
    for (const c of this.clients.values()) {
      if (c.participant.id === participantId) {
        this.send(c.ws, { type: 'result-revealed', result })
        break
      }
    }

    // Also update reader's view
    this.broadcastToReaders({ type: 'results-ready', results: this.sessionData.results })
  }

  async handleRevealAll(ws: WebSocket) {
    const client = this.clients.get(ws)
    if (!client || !this.sessionData) return

    // Only reader can reveal
    if (client.participant.role !== 'reader') {
      this.send(ws, { type: 'error', message: 'Only reader can reveal results' })
      return
    }

    // Mark all as revealed and send to each participant
    for (const result of this.sessionData.results) {
      result.revealed = true
      
      for (const c of this.clients.values()) {
        if (c.participant.id === result.participantId) {
          this.send(c.ws, { type: 'result-revealed', result })
          break
        }
      }
    }

    // Update reader's view
    this.broadcastToReaders({ type: 'results-ready', results: this.sessionData.results })
  }

  async handleSubmit(ws: WebSocket, text: string) {
    const client = this.clients.get(ws)
    if (!client || !this.sessionData) return

    // Only writers can submit
    if (client.participant.role !== 'writer') {
      this.send(ws, { type: 'error', message: 'Only writers can submit' })
      return
    }

    this.sessionData.submissions.set(client.participant.id, text)
    
    // Notify reader that a submission was received
    this.broadcastToReaders({ 
      type: 'submission-received', 
      participantId: client.participant.id 
    })
  }

  handleDisconnect(ws: WebSocket) {
    const client = this.clients.get(ws)
    if (client) {
      this.clients.delete(ws)
      this.broadcast({ type: 'participant-left', participantId: client.participant.id })
    }
  }

  getSessionForClient(participantId: string): Session {
    if (!this.sessionData) {
      throw new Error('No session data')
    }

    const participants: Participant[] = []
    for (const client of this.clients.values()) {
      participants.push(client.participant)
    }

    const isReader = this.sessionData.readerId === participantId

    return {
      code: this.sessionData.code,
      state: this.sessionData.state,
      text: isReader ? this.sessionData.text : '', // Only reader sees text
      participants,
      createdAt: this.sessionData.createdAt,
    }
  }

  send(ws: WebSocket, msg: ServerMessage) {
    try {
      ws.send(JSON.stringify(msg))
    } catch (e) {
      // Client disconnected
    }
  }

  broadcast(msg: ServerMessage, exclude?: WebSocket) {
    for (const client of this.clients.values()) {
      if (client.ws !== exclude) {
        this.send(client.ws, msg)
      }
    }
  }

  broadcastToReaders(msg: ServerMessage) {
    for (const client of this.clients.values()) {
      if (client.participant.role === 'reader') {
        this.send(client.ws, msg)
      }
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    
    // Route vers le bon DO basé sur le code session
    if (url.pathname.startsWith("/session/")) {
      const code = url.pathname.split("/")[2] || 'new'
      const id = env.SESSIONS.idFromName(code)
      const stub = env.SESSIONS.get(id)
      return stub.fetch(request)
    }

    return new Response("Dictt API", { status: 200 })
  },
}
