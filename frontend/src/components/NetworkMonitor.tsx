import { useState, useEffect } from 'react'
import { useWebSocket } from '../hooks/use-websocket'
import { Wifi, WifiOff, Activity } from 'lucide-react'
import { StatsCards } from './StatsCards'
import { ConnectionChart } from './ConnectionChart'
import { ConnectionTable } from './ConnectionTable'
import type { ConnectionLog, NetworkStats } from '../lib/api'

interface NetworkMonitorProps {
  wsUrl?: string
}

// Données d'exemple pour la démonstration
const mockStats: NetworkStats = {
  total_connections: 1234,
  successful_connections: 980,
  failed_connections: 154,
  blocked_connections: 100,
}

const mockConnections: ConnectionLog[] = [
  {
    id: 1,
    user_email: 'john.doe@example.com',
    ip_address: '192.168.1.100',
    location: 'New York, USA',
    device: 'MacBook Pro',
    status: 'success',
    duration: '2m 30s',
    timestamp: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 2,
    user_email: 'jane.smith@example.com',
    ip_address: '192.168.1.101',
    location: 'London, UK',
    device: 'iPhone 12',
    status: 'failed',
    duration: '0s',
    timestamp: new Date(Date.now() - 240000).toISOString(),
  },
  {
    id: 3,
    user_email: 'admin@company.com',
    ip_address: '10.0.0.50',
    location: 'Paris, France',
    device: 'Windows PC',
    status: 'blocked',
    duration: '0s',
    timestamp: new Date(Date.now() - 180000).toISOString(),
  },
  {
    id: 4,
    user_email: 'alice.wilson@example.com',
    ip_address: '192.168.1.102',
    location: 'Tokyo, Japan',
    device: 'Android Phone',
    status: 'success',
    duration: '5m 15s',
    timestamp: new Date(Date.now() - 120000).toISOString(),
  },
]

export function NetworkMonitor({ wsUrl = 'ws://localhost:8000/ws' }: NetworkMonitorProps) {
  const { isConnected, lastMessage } = useWebSocket(wsUrl)
  const [stats, setStats] = useState(mockStats)
  const [connections, setConnections] = useState(mockConnections)

  // Traitement des messages WebSocket en temps réel
  useEffect(() => {
    if (lastMessage) {
      try {
        if (lastMessage.type === 'stats_update') {
          setStats(lastMessage.data)
        } else if (lastMessage.type === 'new_connection') {
          setConnections(prev => [lastMessage.data, ...prev.slice(0, 19)])
        } else if (lastMessage.type === 'connections_update') {
          setConnections(lastMessage.data)
        }
      } catch (error) {
        console.error('Erreur lors du traitement du message WebSocket:', error)
      }
    }
  }, [lastMessage])

  // Simulation de mise à jour des données en temps réel (à retirer quand le backend est connecté)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simuler de nouvelles connexions
      const randomConnection: ConnectionLog = {
        id: Date.now(),
        user_email: `user${Math.floor(Math.random() * 1000)}@example.com`,
        ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
        location: ['New York', 'London', 'Paris', 'Tokyo', 'Berlin'][Math.floor(Math.random() * 5)],
        device: ['MacBook', 'iPhone', 'Android', 'Windows PC'][Math.floor(Math.random() * 4)],
        status: (['success', 'failed', 'blocked'] as const)[Math.floor(Math.random() * 3)],
        duration: `${Math.floor(Math.random() * 10)}m ${Math.floor(Math.random() * 60)}s`,
        timestamp: new Date().toISOString(),
      }
      
      setConnections(prev => [randomConnection, ...prev.slice(0, 19)])
      
      // Mettre à jour les stats
      setStats(prev => ({
        ...prev,
        total_connections: prev.total_connections + 1,
        successful_connections: randomConnection.status === 'success' 
          ? prev.successful_connections + 1 
          : prev.successful_connections,
        failed_connections: randomConnection.status === 'failed' 
          ? prev.failed_connections + 1 
          : prev.failed_connections,
        blocked_connections: randomConnection.status === 'blocked' 
          ? prev.blocked_connections + 1 
          : prev.blocked_connections,
      }))
    }, 10000) // Nouvelle connexion toutes les 10 secondes

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-6">
      {/* En-tête avec statut de connexion */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Network Monitor
            </h1>
            <p className="text-gray-600">
              Surveillance en temps réel du réseau
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {isConnected ? (
            <>
              <Wifi className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-600">
                Connecté
              </span>
            </>
          ) : (
            <>
              <WifiOff className="w-5 h-5 text-red-600" />
              <span className="text-sm font-medium text-red-600">
                Déconnecté
              </span>
            </>
          )}
        </div>
      </div>

      {/* Cartes de statistiques */}
      <StatsCards stats={stats} />

      {/* Graphique des connexions */}
      <ConnectionChart connections={connections} />

      {/* Tableau des connexions */}
      <ConnectionTable connections={connections} />
    </div>
  )
}
