import { useState, useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { NotificationPanel } from './NotificationPanel'
import { useWebSocket } from '../hooks/use-websocket'
import { apiService } from '../lib/api'
import type { User } from '../lib/api'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notifications, setNotifications] = useState<Array<{
    id: string
    type: 'info' | 'warning' | 'error' | 'success'
    message: string
    timestamp: Date
  }>>([])
  
  const location = useLocation()
  const { isConnected, lastMessage } = useWebSocket('ws://localhost:8000/ws')

  // Déterminer la section active basée sur l'URL
  const getActiveSection = () => {
    const path = location.pathname
    if (path.includes('/connections')) return 'connections'
    if (path.includes('/security')) return 'security'
    if (path.includes('/users')) return 'users'
    if (path.includes('/settings')) return 'settings'
    return 'dashboard'
  }

  useEffect(() => {
    const checkAuth = async () => {
      if (!apiService.isAuthenticated()) {
        setIsLoading(false)
        return
      }

      try {
        console.log('🔍 Vérification de l\'authentification...')
        const userData = await apiService.getCurrentUser()
        setUser(userData)
        console.log('✅ Utilisateur authentifié:', userData.email)
        addNotification('success', 'Connexion au backend établie')
      } catch (error) {
        console.error('❌ Échec de la vérification d\'authentification:', error)
        apiService.logout()
        addNotification('error', 'Erreur d\'authentification')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  // Gestion des messages WebSocket
  useEffect(() => {
    if (lastMessage) {
      try {
        const data = JSON.parse(lastMessage.data)
        console.log('📡 Message WebSocket reçu:', data.type)
        
        if (data.type === 'notification') {
          addNotification(data.level || 'info', data.message)
        }
        
        // Les données sont traitées directement par les composants individuels
        
      } catch (error) {
        console.error('❌ Erreur parsing message WebSocket:', error)
      }
    }
  }, [lastMessage])

  // Gestion de la connexion WebSocket
  useEffect(() => {
    if (isConnected) {
      console.log('📡 WebSocket connecté')
      addNotification('success', 'Connexion temps réel active')
    } else {
      console.log('📡 WebSocket déconnecté')
      if (user) {
        addNotification('warning', 'Connexion temps réel perdue')
      }
    }
  }, [isConnected, user])

  const addNotification = (type: 'info' | 'warning' | 'error' | 'success', message: string) => {
    const notification = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      message,
      timestamp: new Date()
    }
    
    setNotifications(prev => [notification, ...prev.slice(0, 4)])
    
    // Auto-suppression après 5 secondes
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id))
    }, 5000)
  }

  const handleLogout = () => {
    console.log('👋 Déconnexion...')
    apiService.logout()
    setUser(null)
    addNotification('info', 'Déconnexion effectuée')
    // La redirection sera gérée par le Navigate ci-dessous
  }

  const handleSectionChange = (section: string) => {
    console.log('🔄 Navigation vers:', section)
    // La navigation sera gérée par React Router
    // Cette fonction est maintenue pour la compatibilité avec Sidebar
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!apiService.isAuthenticated() || !user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar - largeur fixe */}
        <div className="w-64 flex-shrink-0">
          <Sidebar
            activeSection={getActiveSection()}
            onSectionChange={handleSectionChange}
            user={user}
            onLogout={handleLogout}
            isConnected={isConnected}
          />
        </div>

        {/* Contenu principal - prend le reste de l'espace */}
        <main className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Panel de notifications */}
          {notifications.length > 0 && (
            <NotificationPanel 
              notifications={notifications}
              onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
            />
          )}

          {/* Pages avec gestion WebSocket globale */}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
