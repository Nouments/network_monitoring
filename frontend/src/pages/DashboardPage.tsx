import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Sidebar } from '../components/Sidebar'
import { ConnectionChart } from '../components/ConnectionChart'
import { ConnectionTable } from '../components/ConnectionTable'
import { ConnectionFilters } from '../components/ConnectionFilters'
import { RealTimeMetrics } from '../components/RealTimeMetrics'
import { 
  NetworkTrafficChart, 
  ConnectionStatusChart, 
  WeeklyActivityChart, 
  BandwidthChart, 
  ActiveConnectionsChart 
} from '../components/NetworkCharts'
import { useWebSocket } from '../hooks/use-websocket'
import { apiService } from '../lib/api'
import type { ConnectionLog } from '../lib/api'
import type { FilterState } from '../components/ConnectionFilters'

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth()
  const [activeSection, setActiveSection] = useState('overview')
  const [connections, setConnections] = useState<ConnectionLog[]>([])
  const [filteredConnections, setFilteredConnections] = useState<ConnectionLog[]>([])
  const [filters, setFilters] = useState<FilterState>({
    status: '',
    timeRange: '24h',
    user: ''
  })
  const [error, setError] = useState<string | null>(null)

  // WebSocket connection for real-time updates
  const { isConnected, lastMessage } = useWebSocket(apiService.getWebSocketUrl())

  // Load initial data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      console.log('Loading data...')
      setError(null)
      
      // Simuler des données de connexions
      const mockConnections: ConnectionLog[] = [
        {
          id: 1,
          user_email: 'noums@gmail.com',
          ip_address: '192.168.1.100',
          location: 'Paris, France',
          device: 'Desktop - Chrome',
          status: 'success',
          duration: '2h 30m',
          timestamp: new Date().toISOString()
        },
        {
          id: 2,
          user_email: 'user@example.com',
          ip_address: '10.0.0.50',
          location: 'London, UK',
          device: 'Mobile - Safari',
          status: 'failed',
          duration: '0m',
          timestamp: new Date(Date.now() - 3600000).toISOString()
        }
      ]
      
      setConnections(mockConnections)
      setFilteredConnections(mockConnections)
      
      console.log('Data loaded successfully')
    } catch (error) {
      console.error('Failed to load data:', error)
      setError('Failed to load data from server')
    }
  }

  // Handle real-time WebSocket updates
  useEffect(() => {
    if (lastMessage) {
      try {
        if (lastMessage.type === 'new_connection') {
          setConnections(prev => [lastMessage.data, ...prev.slice(0, 49)])
        } else if (lastMessage.type === 'connections_update') {
          setConnections(lastMessage.data)
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error)
      }
    }
  }, [lastMessage])

  // Apply filters to connections
  useEffect(() => {
    let filtered = [...connections]

    if (filters.status) {
      filtered = filtered.filter(conn => conn.status === filters.status)
    }

    if (filters.user) {
      filtered = filtered.filter(conn => 
        conn.user_email.toLowerCase().includes(filters.user.toLowerCase())
      )
    }

    if (filters.timeRange !== 'all') {
      const now = new Date()
      const timeLimit = new Date()
      
      switch (filters.timeRange) {
        case '1h':
          timeLimit.setHours(now.getHours() - 1)
          break
        case '24h':
          timeLimit.setDate(now.getDate() - 1)
          break
        case '7d':
          timeLimit.setDate(now.getDate() - 7)
          break
        case '30d':
          timeLimit.setDate(now.getDate() - 30)
          break
      }
      
      filtered = filtered.filter(conn => 
        new Date(conn.timestamp) >= timeLimit
      )
    }

    setFilteredConnections(filtered)
  }, [connections, filters])

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Network Monitoring Dashboard</h1>
                <p className="text-gray-600">Real-time network statistics and connection monitoring</p>
              </div>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
            
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-red-800">{error}</p>
              </div>
            )}
            
            {/* Métriques en temps réel */}
            <RealTimeMetrics />
            
            {/* Graphiques principaux */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <NetworkTrafficChart />
              <ConnectionStatusChart />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BandwidthChart />
              <ActiveConnectionsChart />
            </div>

            {/* Tableau des connexions récentes */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4">Recent Connections</h3>
              <ConnectionTable 
                connections={filteredConnections.slice(0, 10)} 
                onRefresh={loadData}
              />
            </div>
          </div>
        )
      
      case 'connections':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Connection Logs</h1>
            <ConnectionFilters filters={filters} onFiltersChange={setFilters} />
            <ConnectionTable 
              connections={filteredConnections} 
              onRefresh={loadData}
            />
          </div>
        )
      
      case 'analytics':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Network Analytics</h1>
            
            {/* Graphiques d'analyse */}
            <div className="grid grid-cols-1 gap-6">
              <WeeklyActivityChart />
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <NetworkTrafficChart />
                <ConnectionStatusChart />
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <BandwidthChart />
                <ActiveConnectionsChart />
              </div>
            </div>

            {/* Statistiques détaillées */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4">Detailed Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">99.97%</div>
                  <div className="text-sm text-gray-600">Network Uptime</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">12.5ms</div>
                  <div className="text-sm text-gray-600">Avg Latency</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">425.6 Mbps</div>
                  <div className="text-sm text-gray-600">Peak Bandwidth</div>
                </div>
              </div>
            </div>

            {/* Graphique des connexions existant */}
            {connections.length > 0 && <ConnectionChart connections={connections} />}
          </div>
        )
      
      case 'settings':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium mb-4">Account Information</h2>
              <div className="space-y-2">
                <p><span className="font-medium">Email:</span> {user?.email}</p>
                <p><span className="font-medium">Connection Status:</span> 
                  <span className={`ml-2 ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </p>
              </div>
              <button
                onClick={logout}
                className="mt-6 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        )
      
      default:
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Select a section from the sidebar.</p>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        activeSection={activeSection} 
        onSectionChange={setActiveSection}
        userEmail={user?.email || ''}
      />
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  )
}
