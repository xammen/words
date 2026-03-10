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

type ServerMessage =
  | { type: 'session-created'; code: string; session: Session }
  | { type: 'joined'; session: Session; you: Participant }
  | { type: 'participant-joined'; participant: Participant }
  | { type: 'participant-left'; participantId: string }
  | { type: 'state-changed'; state: SessionState }
  | { type: 'text-set'; text: string }
  | { type: 'submission-received'; participantId: string }
  | { type: 'error'; message: string }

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

export class SessionDO {
  state: DurableObjectState
  clients: Map<WebSocket, ConnectedClient>
  sessionData: {
    code: string
    state: SessionState
    text: string
    readerId: string | null
    submissions: Map<string, string>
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
