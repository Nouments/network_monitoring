import { useState, useEffect } from 'react'
import { ConnectionTable } from './ConnectionTable'
import { ConnectionFilters } from './ConnectionFilters'
import { ConnectionChart } from './ConnectionChart'
import { useWebSocket } from '../hooks/use-websocket'
import { apiService, type ConnectionLog } from '../lib/api'
import type { FilterState } from './ConnectionFilters'

export function ConnectionsPage() {
  const [connections, setConnections] = useState<ConnectionLog[]>([])
  const [filteredConnections, setFilteredConnections] = useState<ConnectionLog[]>([])
  const [filters, setFilters] = useState<FilterState>({
    status: '',
    timeRange: '24h',
    user: ''
  })
  const [isLoading, setIsLoading] = useState(true)

  // WebSocket pour les mises à jour temps réel
  const { lastMessage } = useWebSocket('ws://localhost:8000/ws')

  useEffect(() => {
    loadConnections()
  }, [])

  // Traitement des messages WebSocket
  useEffect(() => {
    if (lastMessage) {
      try {
        console.log('📋 ConnectionsPage - Message WebSocket reçu:', lastMessage)
        
        if (lastMessage.type === 'connections_update' && lastMessage.data) {
          console.log('📋 Mise à jour connexions:', lastMessage.data.length, 'nouvelles')
          // Fusionner les nouvelles connexions avec les existantes
          setConnections(prev => {
            const newConnections = lastMessage.data.filter((newConn: ConnectionLog) => 
              !prev.some(existingConn => existingConn.id === newConn.id)
            )
            return [...newConnections, ...prev].slice(0, 100) // Limiter à 100 entrées
          })
        }
        
      } catch (error) {
        console.error('❌ Erreur parsing WebSocket connexions:', error)
      }
    }
  }, [lastMessage])

  useEffect(() => {
    applyFilters()
  }, [connections, filters])

  const loadConnections = async () => {
    try {
      console.log('📋 Chargement des connexions...')
      setIsLoading(true)
      
      const connectionsData = await apiService.getConnections({ limit: 100 })
      setConnections(connectionsData)
      console.log('✅ Connexions chargées:', connectionsData.length)
    } catch (error) {
      console.error('❌ Erreur lors du chargement des connexions:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...connections]

    if (filters.status) {
      filtered = filtered.filter(conn => conn.status === filters.status)
    }

    if (filters.user) {
      filtered = filtered.filter(conn => 
        conn.user_email.toLowerCase().includes(filters.user.toLowerCase())
      )
    }

    // Filtre par période (simplifié)
    if (filters.timeRange === '1h') {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
      filtered = filtered.filter(conn => new Date(conn.timestamp) > oneHourAgo)
    } else if (filters.timeRange === '24h') {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
      filtered = filtered.filter(conn => new Date(conn.timestamp) > oneDayAgo)
    }

    setFilteredConnections(filtered)
  }

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters)
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded mb-6"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Connexions</h1>
        <p className="text-gray-600">Surveillance et analyse des connexions réseau</p>
      </div>

      {/* Filtres */}
      <div className="mb-6">
        <ConnectionFilters 
          filters={filters} 
          onFiltersChange={handleFiltersChange}
        />
      </div>

      {/* Graphique des connexions */}
      <div className="mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Évolution des Connexions</h3>
          <ConnectionChart connections={filteredConnections} />
        </div>
      </div>

      {/* Tableau des connexions */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold">
            Logs de Connexion ({filteredConnections.length})
          </h3>
        </div>
        <ConnectionTable connections={filteredConnections} />
      </div>
    </div>
  )
}
