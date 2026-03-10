export interface Env {
  SESSIONS: DurableObjectNamespace
}

export class SessionDO {
  state: DurableObjectState
  sessions: Map<WebSocket, { id: string; name: string }>

  constructor(state: DurableObjectState) {
    this.state = state
    this.sessions = new Map()
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    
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
    
    ws.addEventListener("message", (event) => {
      // TODO: Handle messages
      console.log("Message received:", event.data)
    })

    ws.addEventListener("close", () => {
      this.sessions.delete(ws)
    })
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    
    // Route vers le bon DO basé sur le code session
    if (url.pathname.startsWith("/session/")) {
      const code = url.pathname.split("/")[2]
      const id = env.SESSIONS.idFromName(code)
      const stub = env.SESSIONS.get(id)
      return stub.fetch(request)
    }

    return new Response("Dictt API", { status: 200 })
  },
}
