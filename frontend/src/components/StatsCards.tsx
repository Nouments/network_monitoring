import React from 'react'
import { Activity, Users, Download, Upload } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  description?: string
  trend?: {
    value: number
    isPositive: boolean
  }
}

function StatCard({ title, value, icon, description, trend }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {description && (
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          )}
        </div>
        <div className="p-2 bg-blue-50 rounded-full">
          {icon}
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center">
          <span className={`text-sm font-medium ${
            trend.isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend.isPositive ? '+' : ''}{trend.value}%
          </span>
          <span className="text-sm text-gray-500 ml-1">par rapport à hier</span>
        </div>
      )}
    </div>
  )
}

interface StatsCardsProps {
  stats: {
    active_connections: number
    total_today: number
    blocked_connections: number
    bandwidth: string
    changes?: {
      active: string
      total: string
      blocked: string
      bandwidth: string
    }
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  // Calculer les connexions réussies approximativement
  const successful_connections = Math.max(0, stats.total_today - stats.blocked_connections)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title="Connexions Actives"
        value={stats.active_connections.toLocaleString()}
        icon={<Activity className="w-6 h-6 text-blue-600" />}
        description="Connexions en cours"
        trend={{ 
          value: parseInt(stats.changes?.active?.replace('%', '').replace('+', '') || '0'), 
          isPositive: stats.changes?.active?.includes('+') || false 
        }}
      />
      
      <StatCard
        title="Total Aujourd'hui"
        value={stats.total_today.toLocaleString()}
        icon={<Users className="w-6 h-6 text-green-600" />}
        description="Connexions du jour"
        trend={{ 
          value: parseInt(stats.changes?.total?.replace('%', '').replace('+', '') || '0'), 
          isPositive: stats.changes?.total?.includes('+') || false 
        }}
      />
      
      <StatCard
        title="Connexions Réussies"
        value={successful_connections.toLocaleString()}
        icon={<Download className="w-6 h-6 text-green-600" />}
        description="Connexions validées"
        trend={{ value: 8, isPositive: true }}
      />
      
      <StatCard
        title="Connexions Bloquées"
        value={stats.blocked_connections.toLocaleString()}
        icon={<Upload className="w-6 h-6 text-red-600" />}
        description="Connexions refusées"
        trend={{ 
          value: parseInt(stats.changes?.blocked?.replace('%', '').replace('+', '').replace('-', '') || '0'), 
          isPositive: stats.changes?.blocked?.includes('-') || false 
        }}
      />
    </div>
  )
}
