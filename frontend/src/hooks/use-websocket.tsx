import { useEffect, useRef, useState } from "react"

interface WebSocketMessage {
  level: string
  type: string
  data: any
  timestamp: string
}

export function useWebSocket(url: string) {
  const [isConnected, setIsConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null)
  const ws = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<number | null>(null)

  const connect = () => {
    try {
      ws.current = new WebSocket(url)

      ws.current.onopen = () => {
        console.log("[React] WebSocket connecté")
        setIsConnected(true)
        // Envoyer un ping pour maintenir la connexion
        ws.current?.send("ping")
      }

      ws.current.onmessage = (event) => {
        try {
          console.log("[React] 📨 Message WebSocket brut:", event.data)
          const message = JSON.parse(event.data)
          console.log("[React] 📊 Message WebSocket parsé:", message)
          setLastMessage(message)
        } catch (error) {
          console.error("[React] ❌ Erreur parsing WebSocket:", error)
          console.log("[React] 📨 Message non-JSON reçu:", event.data)
        }
      }

      ws.current.onclose = () => {
        console.log("[React] WebSocket déconnecté")
        setIsConnected(false)

        // Tentative de reconnexion après 3 secondes
        reconnectTimeoutRef.current = window.setTimeout(() => {
          console.log("[React] Tentative de reconnexion WebSocket...")
          connect()
        }, 3000)
      }

      ws.current.onerror = (error) => {
        console.error("[React] Erreur WebSocket:", error)
        setIsConnected(false)
      }
    } catch (error) {
      console.error("[React] Erreur lors de la connexion WebSocket:", error)
      setIsConnected(false)
    }
  }

  useEffect(() => {
    connect()

    return () => {
      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current)
      }
      if (ws.current) {
        ws.current.close()
      }
    }
  }, [url])

  const sendMessage = (message: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(message)
    }
  }

  return {
    isConnected,
    lastMessage,
    sendMessage,
  }
}
