import React, { useState, useEffect } from 'react'
import { Activity, TrendingUp, TrendingDown, Wifi, Users, AlertTriangle, Cpu, HardDrive, Zap } from 'lucide-react'
import { realTimeService, type RealTimeMetrics as RealTimeMetricsType } from '../lib/realTimeService'

interface MetricCardProps {
  title: string
  value: string
  change: number
  icon: React.ReactNode
  color: string
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, icon, color }) => {
  const isPositive = change >= 0
  const TrendIcon = isPositive ? TrendingUp : TrendingDown
  
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <div className={`flex items-center mt-2 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            <TrendIcon className="w-4 h-4 mr-1" />
            <span>{Math.abs(change)}%</span>
            <span className="text-gray-500 ml-1">from last hour</span>
          </div>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export const RealTimeMetrics: React.FC = () => {
  const [metrics, setMetrics] = useState<RealTimeMetricsType>({
    activeConnections: 1247,
    bandwidth: 425.6,
    latency: 12.5,
    uptime: 99.97,
    throughput: 856,
    errors: 3,
    cpuUsage: 45,
    memoryUsage: 67,
    networkLoad: 78
  })

  const [changes, setChanges] = useState({
    connections: 5.2,
    bandwidth: 8.7,
    latency: -3.2,
    uptime: 0.1,
    throughput: 12.4,
    errors: -25.0,
    cpu: -2.1,
    memory: 4.3,
    network: 6.8
  })

  useEffect(() => {
    const handleMetricsUpdate = (newMetrics: RealTimeMetricsType) => {
      setMetrics(prev => {
        // Calculer les changements en pourcentage
        const connectionChange = prev.activeConnections > 0 
          ? ((newMetrics.activeConnections - prev.activeConnections) / prev.activeConnections) * 100 
          : 0
        const bandwidthChange = prev.bandwidth > 0 
          ? ((newMetrics.bandwidth - prev.bandwidth) / prev.bandwidth) * 100 
          : 0
        const latencyChange = prev.latency > 0 
          ? ((newMetrics.latency - prev.latency) / prev.latency) * 100 
          : 0
        const uptimeChange = prev.uptime > 0 
          ? ((newMetrics.uptime - prev.uptime) / prev.uptime) * 100 
          : 0
        const throughputChange = prev.throughput > 0 
          ? ((newMetrics.throughput - prev.throughput) / prev.throughput) * 100 
          : 0
        const cpuChange = prev.cpuUsage > 0 
          ? ((newMetrics.cpuUsage - prev.cpuUsage) / prev.cpuUsage) * 100 
          : 0

        setChanges({
          connections: connectionChange,
          bandwidth: bandwidthChange,
          latency: latencyChange,
          uptime: uptimeChange,
          throughput: throughputChange,
          errors: Math.random() * 40 - 20, // Simulation pour les erreurs
          cpu: cpuChange,
          memory: Math.random() * 10 - 5, // Simulation pour la mémoire
          network: Math.random() * 15 - 7.5 // Simulation pour le réseau
        })

        return newMetrics
      })
    }

    realTimeService.subscribeToMetrics(handleMetricsUpdate)

    return () => {
      realTimeService.unsubscribeMetrics(handleMetricsUpdate)
    }
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <MetricCard
        title="Active Connections"
        value={metrics.activeConnections.toLocaleString()}
        change={changes.connections}
        icon={<Wifi className="w-6 h-6 text-white" />}
        color="bg-blue-500"
      />
      
      <MetricCard
        title="Bandwidth Usage"
        value={`${metrics.bandwidth.toFixed(1)} Mbps`}
        change={changes.bandwidth}
        icon={<Activity className="w-6 h-6 text-white" />}
        color="bg-green-500"
      />
      
      <MetricCard
        title="Average Latency"
        value={`${metrics.latency.toFixed(1)}ms`}
        change={changes.latency}
        icon={<Zap className="w-6 h-6 text-white" />}
        color="bg-yellow-500"
      />
      
      <MetricCard
        title="System Uptime"
        value={`${metrics.uptime.toFixed(2)}%`}
        change={changes.uptime}
        icon={<TrendingUp className="w-6 h-6 text-white" />}
        color="bg-indigo-500"
      />
      
      <MetricCard
        title="Network Throughput"
        value={`${metrics.throughput.toFixed(0)} MB/s`}
        change={changes.throughput}
        icon={<Activity className="w-6 h-6 text-white" />}
        color="bg-purple-500"
      />
      
      <MetricCard
        title="Security Incidents"
        value={metrics.errors.toString()}
        change={changes.errors}
        icon={<AlertTriangle className="w-6 h-6 text-white" />}
        color="bg-red-500"
      />

      <MetricCard
        title="CPU Usage"
        value={`${metrics.cpuUsage.toFixed(1)}%`}
        change={changes.cpu}
        icon={<Cpu className="w-6 h-6 text-white" />}
        color="bg-orange-500"
      />
      
      <MetricCard
        title="Memory Usage"
        value={`${metrics.memoryUsage.toFixed(1)}%`}
        change={changes.memory}
        icon={<HardDrive className="w-6 h-6 text-white" />}
        color="bg-teal-500"
      />
      
      <MetricCard
        title="Network Load"
        value={`${metrics.networkLoad.toFixed(1)}%`}
        change={changes.network}
        icon={<Wifi className="w-6 h-6 text-white" />}
        color="bg-pink-500"
      />
    </div>
  )
}
