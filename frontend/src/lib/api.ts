// API client pour la communication avec le backend
export interface User {
  id: string
  email: string
}

export interface ConnectionLog {
  id: string
  user: string
  ip: string
  location: string
  device: string
  status: 'success' | 'failed' | 'blocked'
  duration: string
  timestamp: string
}

export interface NetworkStats {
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

export interface SecurityEvent {
  id: number
  event_type: string
  source_ip: string
  target_user?: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  timestamp: string
}

export interface RealTimeMetrics {
  active_connections: number
  bandwidth: number
  latency: number
  uptime: number
  throughput: number
  errors: number
  cpu_usage: number
  memory_usage: number
  network_load: number
}

export interface UsersStats {
  total_users: number
  active_today: number
  new_this_week: number
  user_growth: number
}

class ApiService {
  private baseUrl = 'http://localhost:8000'
  private token: string | null = null

  constructor() {
    this.token = localStorage.getItem('token')
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }
    
    return headers
  }

  async login(credentials: { email: string; password: string }): Promise<{ user: User; access_token: string }> {
    console.log('🔐 Tentative de connexion:', credentials.email)
    
    const response = await fetch(`${this.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Login failed')
    }

    const data = await response.json()
    this.token = data.access_token
    localStorage.setItem('token', this.token!)
    
    console.log('✅ Connexion réussie:', data.user.email)
    return data
  }

  logout() {
    this.token = null
    localStorage.removeItem('token')
    console.log('👋 Déconnexion effectuée')
  }

  isAuthenticated(): boolean {
    return !!this.token
  }

  async getCurrentUser(): Promise<User> {
    console.log('👤 Récupération utilisateur actuel')
    
    const response = await fetch(`${this.baseUrl}/api/auth/me`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to get current user')
    }

    const user = await response.json()
    console.log('✅ Utilisateur récupéré:', user.email)
    return user
  }

  async getStats(): Promise<NetworkStats> {
    console.log('📊 Récupération des statistiques réseau')
    
    const response = await fetch(`${this.baseUrl}/api/stats`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to get stats')
    }

    const stats = await response.json()
    console.log('✅ Statistiques récupérées:', stats)
    return stats
  }

  async getConnections(params: { limit?: number; status?: string; user?: string } = {}): Promise<ConnectionLog[]> {
    console.log('📋 Récupération des logs de connexion')
    
    const searchParams = new URLSearchParams()
    if (params.limit) searchParams.append('limit', params.limit.toString())
    if (params.status) searchParams.append('status', params.status)
    if (params.user) searchParams.append('user', params.user)

    const response = await fetch(`${this.baseUrl}/api/connection-logs?${searchParams}`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to get connections')
    }

    const connections = await response.json()
    console.log('✅ Logs de connexion récupérés:', connections.length, 'entrées')
    return connections
  }

  async getSecurityEvents(limit: number = 20): Promise<SecurityEvent[]> {
    console.log('🔒 Récupération des événements de sécurité')
    
    const response = await fetch(`${this.baseUrl}/api/security/events?limit=${limit}`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to get security events')
    }

    const events = await response.json()
    console.log('✅ Événements de sécurité récupérés:', events.length, 'événements')
    return events
  }

  async getRealTimeMetrics(): Promise<RealTimeMetrics> {
    console.log('⚡ Récupération des métriques temps réel')
    
    const response = await fetch(`${this.baseUrl}/api/metrics/realtime`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to get real-time metrics')
    }

    const metrics = await response.json()
    console.log('✅ Métriques temps réel récupérées:', metrics)
    return metrics
  }

  async getUsersStats(): Promise<UsersStats> {
    console.log('👥 Récupération des statistiques utilisateurs')
    
    const response = await fetch(`${this.baseUrl}/api/users/stats`, {
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to get users stats')
    }

    const stats = await response.json()
    console.log('✅ Statistiques utilisateurs récupérées:', stats)
    return stats
  }

  async startSimulation(): Promise<void> {
    console.log('🚀 Démarrage de la simulation')
    
    const response = await fetch(`${this.baseUrl}/api/simulation/start`, {
      method: 'POST',
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to start simulation')
    }

    console.log('✅ Simulation démarrée')
  }

  async stopSimulation(): Promise<void> {
    console.log('⏹️ Arrêt de la simulation')
    
    const response = await fetch(`${this.baseUrl}/api/simulation/stop`, {
      method: 'POST',
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      throw new Error('Failed to stop simulation')
    }

    console.log('✅ Simulation arrêtée')
  }

  getWebSocketUrl(): string {
    return `ws://localhost:8000/ws`
  }
}

export const apiService = new ApiService()
