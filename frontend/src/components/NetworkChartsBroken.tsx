import React, { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { format, subDays, subHours } from 'date-fns'
import { useWebSocket } from '../hooks/use-websocket'

// Génération de données temps réel améliorées
const generateRealtimeTrafficData = () => {
  const data = []
  const now = new Date()
  
  for (let i = 23; i >= 0; i--) {
    const time = subHours(now, i)
    const baseTraffic = 100 + Math.sin((24 - i) * Math.PI / 12) * 50 // Pattern journalier
    data.push({
      time: format(time, 'HH:mm'),
      incoming: Math.floor(baseTraffic + Math.random() * 30),
      outgoing: Math.floor(baseTraffic * 0.8 + Math.random() * 25),
      bandwidth: Math.floor(baseTraffic * 2.5 + Math.random() * 100),
      connections: Math.floor(baseTraffic * 0.6 + Math.random() * 20)
    })
  }
  return data
}

// Données simulées pour le graphique hebdomadaire
const generateWeeklyData = () => {
  const data = []
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i)
    const dayFactor = [0.8, 1.2, 1.1, 1.0, 1.3, 1.5, 0.9][i] // Pattern hebdomadaire
    data.push({
      day: format(date, 'EEE'),
      connections: Math.floor((Math.random() * 100 + 150) * dayFactor),
      users: Math.floor((Math.random() * 30 + 40) * dayFactor),
      incidents: Math.floor(Math.random() * 8) + 1,
      bandwidth: Math.floor((Math.random() * 200 + 300) * dayFactor)
    })
  }
  return data
}

export const NetworkTrafficChart: React.FC = () => {
  const [trafficData, setTrafficData] = useState(generateRealtimeTrafficData())
  const { lastMessage } = useWebSocket('ws://localhost:8000/ws')

  useEffect(() => {
    // Mise à jour périodique des données
    const interval = setInterval(() => {
      setTrafficData(generateRealtimeTrafficData())
    }, 10000) // Toutes les 10 secondes

    return () => clearInterval(interval)
  }, [])

  // Mise à jour via WebSocket
  useEffect(() => {
    if (lastMessage?.type === 'real_time_metrics') {
      // Mise à jour progressive des données
      setTrafficData(prev => {
        const newData = [...prev]
        // Ajouter un nouveau point et retirer le plus ancien
        const now = new Date()
        newData.shift()
        newData.push({
          time: format(now, 'HH:mm'),
          incoming: Math.floor(lastMessage.data.bandwidth * 0.6 + Math.random() * 20),
          outgoing: Math.floor(lastMessage.data.bandwidth * 0.4 + Math.random() * 15),
          bandwidth: Math.floor(lastMessage.data.bandwidth),
          connections: lastMessage.data.active_connections || Math.floor(Math.random() * 50) + 20
        })
        return newData
      })
    }
  }, [lastMessage])

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">🌐 Trafic Réseau (24h)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={trafficData}>
          <defs>
            <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="time" 
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
            label={{ value: 'Mbps', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#f9fafb', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            labelStyle={{ color: '#374151' }}
            labelFormatter={(value) => `Heure: ${value}`}
            formatter={(value, name) => [`${value} Mbps`, name]}
          />
          <Legend />
          <Area 
            type="monotone" 
            dataKey="incoming" 
            stackId="1"
            stroke="#3b82f6" 
            fill="url(#colorIncoming)"
            strokeWidth={2}
            name="Entrant"
          />
          <Area 
            type="monotone" 
            dataKey="outgoing" 
            stackId="1"
            stroke="#10b981" 
            fill="url(#colorOutgoing)"
            strokeWidth={2}
            name="Sortant"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export const ConnectionStatusChart: React.FC = () => {
  const [statusData, setStatusData] = useState([
    { name: 'Réussies', value: 75, color: '#10b981' },
    { name: 'Échouées', value: 15, color: '#ef4444' },
    { name: 'Bloquées', value: 8, color: '#f59e0b' },
    { name: 'En attente', value: 2, color: '#6b7280' }
  ])
  const { lastMessage } = useWebSocket('ws://localhost:8000/ws')

  useEffect(() => {
    if (lastMessage?.type === 'stats_update') {
      const stats = lastMessage.data
      const total = stats.active_connections || 100
      setStatusData([
        { name: 'Actives', value: Math.floor(total * 0.7), color: '#10b981' },
        { name: 'Bloquées', value: stats.blocked_connections || Math.floor(total * 0.1), color: '#ef4444' },
        { name: 'En transit', value: Math.floor(total * 0.15), color: '#3b82f6' },
        { name: 'En attente', value: Math.floor(total * 0.05), color: '#6b7280' }
      ])
    }
  }, [lastMessage])

  const RADIAN = Math.PI / 180
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">📊 État des Connexions</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={statusData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomizedLabel}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {statusData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#f9fafb', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            iconType="circle"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
    
export const WeeklyActivityChart: React.FC = () => {
  const weeklyData = generateWeeklyData()

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">📈 Activité Hebdomadaire</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={weeklyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="day" 
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#f9fafb', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          />
          <Legend />
          <Bar 
            dataKey="connections" 
            fill="#3b82f6" 
            name="Connexions"
            radius={[4, 4, 0, 0]}
          />
          <Bar 
            dataKey="users" 
            fill="#10b981" 
            name="Utilisateurs"
            radius={[4, 4, 0, 0]}
          />
          <Bar 
            dataKey="incidents" 
            fill="#ef4444" 
            name="Incidents"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export const BandwidthChart: React.FC = () => {
  const [trafficData, setTrafficData] = useState<TrafficData[]>([])

  useEffect(() => {
    const handleTrafficUpdate = (data: TrafficData[]) => {
      setTrafficData(data)
    }

    realTimeService.subscribeToTraffic(handleTrafficUpdate)

    return () => {
      realTimeService.unsubscribeTraffic(handleTrafficUpdate)
    }
  }, [])

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Bandwidth Usage</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={trafficData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip 
            formatter={(value) => [`${value} Mbps`, 'Bandwidth']}
          />
          <Line 
            type="monotone" 
            dataKey="bandwidth" 
            stroke="#f59e0b" 
            strokeWidth={3}
            dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export const ActiveConnectionsChart: React.FC = () => {
  const [trafficData, setTrafficData] = useState<TrafficData[]>([])

  useEffect(() => {
    const handleTrafficUpdate = (data: TrafficData[]) => {
      setTrafficData(data)
    }

    realTimeService.subscribeToTraffic(handleTrafficUpdate)

    return () => {
      realTimeService.unsubscribeTraffic(handleTrafficUpdate)
    }
  }, [])

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Active Connections</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={trafficData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip 
            formatter={(value) => [`${value}`, 'Active Connections']}
          />
          <Line 
            type="monotone" 
            dataKey="connections" 
            stroke="#8b5cf6" 
            strokeWidth={2}
            dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 3 }}
            activeDot={{ r: 5, stroke: '#8b5cf6', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
