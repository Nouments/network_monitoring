import { useState, useEffect } from 'react'
import { Shield, AlertTriangle, Eye, Lock } from 'lucide-react'
import { Badge } from './ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { useWebSocket } from '../hooks/use-websocket'
import { apiService, type SecurityEvent } from '../lib/api'

export function SecurityPage() {
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // WebSocket pour les mises à jour temps réel
  const { lastMessage } = useWebSocket('ws://localhost:8000/ws')

  useEffect(() => {
    loadSecurityEvents()
  }, [])

  // Traitement des messages WebSocket
  useEffect(() => {
    if (lastMessage) {
      try {
        console.log('🔒 SecurityPage - Message WebSocket reçu:', lastMessage)
        
        if (lastMessage.type === 'security_events' && lastMessage.data) {
          console.log('🔒 Nouveaux événements de sécurité:', lastMessage.data.length)
          // Fusionner les nouveaux événements avec les existants
          setSecurityEvents(prev => {
            const newEvents = lastMessage.data.filter((newEvent: SecurityEvent) => 
              !prev.some(existingEvent => existingEvent.id === newEvent.id)
            )
            return [...newEvents, ...prev].slice(0, 50) // Limiter à 50 événements
          })
        }
        
      } catch (error) {
        console.error('❌ Erreur parsing WebSocket sécurité:', error)
      }
    }
  }, [lastMessage])

  const loadSecurityEvents = async () => {
    try {
      console.log('🔒 Chargement des événements de sécurité...')
      setIsLoading(true)
      
      const events = await apiService.getSecurityEvents(50)
      setSecurityEvents(events)
      console.log('✅ Événements de sécurité chargés:', events.length)
    } catch (error) {
      console.error('❌ Erreur lors du chargement des événements de sécurité:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getEventIcon = (eventType: string) => {
    switch (eventType.toLowerCase()) {
      case 'intrusion_attempt':
        return <Shield className="h-4 w-4" />
      case 'suspicious_activity':
        return <Eye className="h-4 w-4" />
      case 'failed_login':
        return <Lock className="h-4 w-4" />
      default:
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  const formatEventType = (eventType: string) => {
    return eventType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sécurité Réseau</h1>
        <p className="text-gray-600">Surveillance des événements de sécurité et menaces</p>
      </div>

      {/* Statistiques de sécurité */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Événements</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityEvents.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critique</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {securityEvents.filter(e => e.severity === 'critical').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Élevé</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {securityEvents.filter(e => e.severity === 'high').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Moyen/Faible</CardTitle>
            <Eye className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {securityEvents.filter(e => e.severity === 'medium' || e.severity === 'low').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des événements de sécurité */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold">Événements de Sécurité Récents</h3>
        </div>
        <div className="divide-y">
          {securityEvents.map((event) => (
            <div key={event.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    {getEventIcon(event.event_type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="text-sm font-medium text-gray-900">
                        {formatEventType(event.event_type)}
                      </p>
                      <Badge className={getSeverityColor(event.severity)}>
                        {event.severity.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{event.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>IP: {event.source_ip}</span>
                      {event.target_user && <span>Utilisateur: {event.target_user}</span>}
                      <span>{new Date(event.timestamp).toLocaleString('fr-FR')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {securityEvents.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              <Shield className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>Aucun événement de sécurité détecté</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
