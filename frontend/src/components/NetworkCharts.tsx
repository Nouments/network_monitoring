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
import { format, subDays } from 'date-fns'

// Types simples
interface TrafficData {
  time: string
  incoming: number
  outgoing: number
  bandwidth: number
  connections: number
}

interface ConnectionStatus {
  name: string
  value: number
  color: string
}

// Données simulées
const generateWeeklyData = () => {
  const data = []
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i)
    data.push({
      day: format(date, 'EEE'),
      connections: Math.floor(Math.random() * 200) + 100,
      users: Math.floor(Math.random() * 50) + 20,
      incidents: Math.floor(Math.random() * 10)
    })
  }
  return data
}

const generateTrafficData = (): TrafficData[] => {
  const data = []
  for (let i = 23; i >= 0; i--) {
    data.push({
      time: `${23 - i}:00`,
      incoming: Math.floor(Math.random() * 100) + 50,
      outgoing: Math.floor(Math.random() * 80) + 30,
      bandwidth: Math.floor(Math.random() * 500) + 200,
      connections: Math.floor(Math.random() * 50) + 20
    })
  }
  return data
}

export const NetworkTrafficChart: React.FC = () => {
  const [trafficData] = useState(generateTrafficData())

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Network Traffic (24h)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={trafficData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Area 
            type="monotone" 
            dataKey="incoming" 
            stackId="1"
            stroke="#3b82f6" 
            fill="#3b82f6"
            fillOpacity={0.6}
            name="Incoming"
          />
          <Area 
            type="monotone" 
            dataKey="outgoing" 
            stackId="1"
            stroke="#10b981" 
            fill="#10b981"
            fillOpacity={0.6}
            name="Outgoing"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export const ConnectionStatusChart: React.FC = () => {
  const statusData: ConnectionStatus[] = [
    { name: 'Successful', value: 75, color: '#10b981' },
    { name: 'Failed', value: 15, color: '#ef4444' },
    { name: 'Blocked', value: 8, color: '#f59e0b' },
    { name: 'Pending', value: 2, color: '#6b7280' }
  ]

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Connection Status</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={statusData}
            cx="50%"
            cy="50%"
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            label
          >
            {statusData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export const WeeklyActivityChart: React.FC = () => {
  const weeklyData = generateWeeklyData()

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Weekly Activity</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={weeklyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="connections" fill="#3b82f6" name="Connections" />
          <Bar dataKey="users" fill="#10b981" name="Active Users" />
          <Bar dataKey="incidents" fill="#ef4444" name="Incidents" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export const BandwidthChart: React.FC = () => {
  const [trafficData] = useState(generateTrafficData())

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Bandwidth Usage</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={trafficData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="bandwidth" stroke="#8b5cf6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export const ActiveConnectionsChart: React.FC = () => {
  const [trafficData] = useState(generateTrafficData())

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Active Connections</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={trafficData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="connections" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
