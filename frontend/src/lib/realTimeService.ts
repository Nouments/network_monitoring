// Service pour gérer les données temps réel - DÉSACTIVÉ au profit du WebSocket
export interface RealTimeMetrics {
  activeConnections: number
  bandwidth: number
  latency: number
  uptime: number
  throughput: number
  errors: number
  cpuUsage: number
  memoryUsage: number
  networkLoad: number
}

export interface TrafficData {
  time: string
  incoming: number
  outgoing: number
  bandwidth: number
  connections: number
}

export interface ConnectionStatus {
  name: string
  value: number
  color: string
}

export class RealTimeDataService {
  private static instance: RealTimeDataService
  private metricsSubscribers: ((data: RealTimeMetrics) => void)[] = []
  private trafficSubscribers: ((data: TrafficData[]) => void)[] = []
  private statusSubscribers: ((data: ConnectionStatus[]) => void)[] = []
  private intervals: NodeJS.Timeout[] = []
  
  static getInstance(): RealTimeDataService {
    if (!RealTimeDataService.instance) {
      RealTimeDataService.instance = new RealTimeDataService()
    }
    return RealTimeDataService.instance
  }

  // MÉTHODES DÉSACTIVÉES - Utilisation WebSocket backend
  subscribeToMetrics(_callback: (data: RealTimeMetrics) => void) {
    console.log('⚠️ Service temps réel désactivé - utilisation WebSocket')
    // this.metricsSubscribers.push(callback)
    // this.startMetricsUpdates()
  }

  subscribeToTraffic(_callback: (data: TrafficData[]) => void) {
    console.log('⚠️ Service temps réel désactivé - utilisation WebSocket')
    // this.trafficSubscribers.push(callback)
    // this.startTrafficUpdates()
  }

  subscribeToStatus(_callback: (data: ConnectionStatus[]) => void) {
    console.log('⚠️ Service temps réel désactivé - utilisation WebSocket')
    // this.statusSubscribers.push(callback)
    // this.startStatusUpdates()
  }

  unsubscribeMetrics(callback: (data: RealTimeMetrics) => void) {
    this.metricsSubscribers = this.metricsSubscribers.filter(cb => cb !== callback)
  }

  unsubscribeTraffic(callback: (data: TrafficData[]) => void) {
    this.trafficSubscribers = this.trafficSubscribers.filter(cb => cb !== callback)
  }

  unsubscribeStatus(callback: (data: ConnectionStatus[]) => void) {
    this.statusSubscribers = this.statusSubscribers.filter(cb => cb !== callback)
  }

  private startMetricsUpdates() {
    if (this.intervals.length === 0) {
      // Métriques temps réel toutes les 2 secondes
      const metricsInterval = setInterval(() => {
        const metrics: RealTimeMetrics = {
          activeConnections: Math.floor(Math.random() * 50) + 1200,
          bandwidth: Math.random() * 200 + 300,
          latency: Math.random() * 15 + 5,
          uptime: 99.5 + Math.random() * 0.5,
          throughput: Math.random() * 500 + 500,
          errors: Math.floor(Math.random() * 5),
          cpuUsage: Math.random() * 30 + 20,
          memoryUsage: Math.random() * 20 + 60,
          networkLoad: Math.random() * 40 + 30
        }
        
        this.metricsSubscribers.forEach(callback => callback(metrics))
      }, 2000)

      this.intervals.push(metricsInterval)
    }
  }

  private startTrafficUpdates() {
    // Données de trafic toutes les 5 secondes
    const trafficInterval = setInterval(() => {
      const data: TrafficData[] = []
      const now = new Date()
      
      for (let i = 23; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60 * 60 * 1000)
        data.push({
          time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          incoming: Math.floor(Math.random() * 100) + 50,
          outgoing: Math.floor(Math.random() * 80) + 30,
          bandwidth: Math.floor(Math.random() * 500) + 200,
          connections: Math.floor(Math.random() * 50) + 20
        })
      }
      
      this.trafficSubscribers.forEach(callback => callback(data))
    }, 5000)

    this.intervals.push(trafficInterval)
  }

  private startStatusUpdates() {
    // Statuts de connexion toutes les 10 secondes
    const statusInterval = setInterval(() => {
      const total = Math.floor(Math.random() * 100) + 900
      const successful = Math.floor(total * (0.7 + Math.random() * 0.2))
      const failed = Math.floor(total * (0.1 + Math.random() * 0.1))
      const blocked = Math.floor(total * (0.05 + Math.random() * 0.05))
      const pending = total - successful - failed - blocked

      const data: ConnectionStatus[] = [
        { name: 'Successful', value: successful, color: '#10b981' },
        { name: 'Failed', value: failed, color: '#ef4444' },
        { name: 'Blocked', value: blocked, color: '#f59e0b' },
        { name: 'Pending', value: pending, color: '#6b7280' }
      ]
      
      this.statusSubscribers.forEach(callback => callback(data))
    }, 10000)

    this.intervals.push(statusInterval)
  }

  destroy() {
    this.intervals.forEach(interval => clearInterval(interval))
    this.intervals = []
    this.metricsSubscribers = []
    this.trafficSubscribers = []
    this.statusSubscribers = []
  }
}

export const realTimeService = RealTimeDataService.getInstance()
