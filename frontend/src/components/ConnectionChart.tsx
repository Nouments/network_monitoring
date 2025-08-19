import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface ConnectionLog {
  id: number
  user_email: string
  ip_address: string
  location: string
  device: string
  status: 'success' | 'failed' | 'blocked'
  duration: string
  timestamp: string
}

interface ConnectionChartProps {
  connections: ConnectionLog[]
}

export function ConnectionChart({ connections }: ConnectionChartProps) {
  // Transformer les données de connexion en données de graphique
  const chartData = connections.reduce((acc: any[], conn) => {
    const date = new Date(conn.timestamp).toISOString().split('T')[0]
    const existing = acc.find(item => item.date === date)
    
    if (existing) {
      existing.total += 1
      if (conn.status === 'success') existing.success += 1
      if (conn.status === 'failed') existing.failed += 1
      if (conn.status === 'blocked') existing.blocked += 1
    } else {
      acc.push({
        date,
        total: 1,
        success: conn.status === 'success' ? 1 : 0,
        failed: conn.status === 'failed' ? 1 : 0,
        blocked: conn.status === 'blocked' ? 1 : 0,
      })
    }
    
    return acc
  }, []).slice(-7) // Garder seulement les 7 derniers jours
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Graphique des Connexions
      </h3>
      
            <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString()}
              formatter={(value: number, name: string) => [value, name]}
            />
            <Line 
              type="monotone" 
              dataKey="total" 
              stroke="#2563eb" 
              strokeWidth={2}
              name="Total"
            />
            <Line 
              type="monotone" 
              dataKey="success" 
              stroke="#16a34a" 
              strokeWidth={2}
              name="Success"
            />
            <Line 
              type="monotone" 
              dataKey="failed" 
              stroke="#dc2626" 
              strokeWidth={2}
              name="Failed"
            />
            <Line 
              type="monotone" 
              dataKey="blocked" 
              stroke="#ea580c" 
              strokeWidth={2}
              name="Blocked"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
          <span>Connexions</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>Bytes entrants</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span>Bytes sortants</span>
        </div>
      </div>
    </div>
  )
}
