import { useState, useEffect } from 'react'
import { StatsCards } from './StatsCards'
import { 
  NetworkTrafficChart, 
  ConnectionStatusChart, 
  WeeklyActivityChart, 
  BandwidthChart, 
  ActiveConnectionsChart 
} from './NetworkCharts'
import { useWebSocket } from '../hooks/use-websocket'
import { apiService, type NetworkStats, type RealTimeMetrics as RealTimeMetricsType } from '../lib/api'

export function DashboardPage() {
  const [stats, setStats] = useState<NetworkStats | null>(null)
  const [realTimeData, setRealTimeData] = useState<RealTimeMetricsType>({
    active_connections: 0,
    bandwidth: 0,
    latency: 0,
    uptime: 99.9,
    throughput: 0,
    errors: 0,
    cpu_usage: 0,
    memory_usage: 0,
    network_load: 0
  })
  const [isLoading, setIsLoading] = useState(true)

  // WebSocket pour les mises à jour temps réel
  const { lastMessage } = useWebSocket('ws://localhost:8000/ws')

  useEffect(() => {
    console.log('📊 Initialisation DashboardPage')
    loadDashboardData()
  }, [])

  // Traitement des messages WebSocket
  useEffect(() => {
    if (lastMessage) {
      try {
        console.log('📊 DashboardPage - Message WebSocket reçu:', lastMessage)
        
        if (lastMessage.type === 'real_time_metrics' && lastMessage.data) {
          console.log('📊 Mise à jour métriques temps réel:', lastMessage.data)
          setRealTimeData(lastMessage.data)
        }
        
        if (lastMessage.type === 'stats_update' && lastMessage.data) {
          console.log('📈 Mise à jour stats réseau:', lastMessage.data)
          setStats(lastMessage.data)
        }
        
      } catch (error) {
        console.error('❌ Erreur traitement WebSocket dashboard:', error)
        console.log('❌ Message problématique:', lastMessage)
      }
    }
  }, [lastMessage])

  const loadDashboardData = async () => {
    try {
      console.log('📊 Chargement des données du dashboard...')
      setIsLoading(true)
      
      // Charger les données initiales du backend
      const [statsData, metricsData] = await Promise.all([
        apiService.getStats(),
        apiService.getRealTimeMetrics()
      ])
      
      setStats(statsData)
      setRealTimeData(metricsData)
      console.log('✅ Données du dashboard chargées depuis le backend')
    } catch (error) {
      console.error('❌ Erreur lors du chargement, utilisation de données par défaut:', error)
      // Données par défaut si le backend n'est pas disponible
      setStats({
        total_connections: 1250,
        successful_connections: 1180,
        failed_connections: 45,
        blocked_connections: 25
      })
      setRealTimeData({
        active_connections: 42,
        bandwidth: 85.6,
        latency: 12,
        uptime: 99.9,
        throughput: 120,
        errors: 3,
        cpu_usage: 45,
        memory_usage: 68,
        network_load: 72
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Réseau</h1>
        <p className="text-gray-600">Vue d'ensemble de l'activité réseau en temps réel</p>
      </div>

      {/* Cartes statistiques */}
      <div className="mb-8">
        {stats ? (
          <StatsCards stats={stats} />
        ) : (
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Métriques temps réel */}
      <div className="mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">⚡ Métriques Temps Réel</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{realTimeData.active_connections}</div>
              <div className="text-sm text-gray-600">Connexions Actives</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{realTimeData.bandwidth.toFixed(1)} Mbps</div>
              <div className="text-sm text-gray-600">Bande Passante</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{realTimeData.latency.toFixed(0)} ms</div>
              <div className="text-sm text-gray-600">Latence</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{realTimeData.uptime.toFixed(1)}%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
            <div className="text-center p-4 bg-indigo-50 rounded-lg">
              <div className="text-2xl font-bold text-indigo-600">{realTimeData.cpu_usage.toFixed(0)}%</div>
              <div className="text-sm text-gray-600">CPU</div>
            </div>
            <div className="text-center p-4 bg-pink-50 rounded-lg">
              <div className="text-2xl font-bold text-pink-600">{realTimeData.memory_usage.toFixed(0)}%</div>
              <div className="text-sm text-gray-600">Mémoire</div>
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques principaux */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">📊 Trafic Réseau</h3>
          <NetworkTrafficChart />
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">🔗 Statut des Connexions</h3>
          <ConnectionStatusChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">📅 Activité Hebdomadaire</h3>
          <WeeklyActivityChart />
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">📈 Bande Passante</h3>
          <BandwidthChart />
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">🟢 Connexions Actives</h3>
          <ActiveConnectionsChart />
        </div>
      </div>
    </div>
  )
}
