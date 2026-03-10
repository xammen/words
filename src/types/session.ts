// Session Types & WebSocket Protocol

export type Role = 'reader' | 'writer'

export type SessionState = 'waiting' | 'active' | 'finished'

export interface Participant {
  id: string
  name: string
  role: Role
  joinedAt: number
}

export interface Session {
  code: string
  state: SessionState
  text: string // Le texte de la dictée (visible que par reader)
  participants: Participant[]
  createdAt: number
}

// Messages Client -> Server
export type ClientMessage = 
  | { type: 'create'; name: string }
  | { type: 'join'; code: string; name: string }
  | { type: 'set-text'; text: string }
  | { type: 'start' }
  | { type: 'finish' }
  | { type: 'submit'; text: string }

// Messages Server -> Client
export type ServerMessage =
  | { type: 'session-created'; code: string; session: Session }
  | { type: 'joined'; session: Session; you: Participant }
  | { type: 'participant-joined'; participant: Participant }
  | { type: 'participant-left'; participantId: string }
  | { type: 'state-changed'; state: SessionState }
  | { type: 'text-set'; text: string } // Pour le reader uniquement
  | { type: 'submission-received'; participantId: string }
  | { type: 'error'; message: string }
