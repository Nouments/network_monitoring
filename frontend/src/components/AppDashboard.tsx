import { useState, useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { DashboardPage } from './DashboardPage'
import { ConnectionsPage } from './ConnectionsPage'
import { SecurityPage } from './SecurityPage'
import { UsersPage } from './UsersPage'
import { SettingsPage } from './SettingsPage'
import { NotificationPanel } from './NotificationPanel'
import { useWebSocket } from '../hooks/use-websocket'
import { apiService } from '../lib/api'
import type { User } from '../lib/api'

// Définition des routes
const routes = {
  dashboard: DashboardPage,
  connections: ConnectionsPage,
  security: SecurityPage,
  users: UsersPage,
  settings: SettingsPage,
} as const

type RouteKey = keyof typeof routes

export function AppDashboard() {
  const [activeSection, setActiveSection] = useState<RouteKey>('dashboard')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notifications, setNotifications] = useState<Array<{
    id: string
    type: 'info' | 'warning' | 'error' | 'success'
    message: string
    timestamp: Date
  }>>([])

  // WebSocket pour les mises à jour temps réel
  const { isConnected, lastMessage } = useWebSocket('ws://localhost:8000/ws')

  // Vérification de l'authentification au montage
  useEffect(() => {
    const checkAuth = async () => {
      if (apiService.isAuthenticated()) {
        try {
          console.log('🔍 Vérification de l\'authentification...')
          const userData = await apiService.getCurrentUser()
          setUser(userData)
          setIsAuthenticated(true)
          console.log('✅ Utilisateur authentifié:', userData.email)
          
          // Notification de connexion réussie
          addNotification('success', 'Connexion établie avec le backend')
        } catch (error) {
          console.error('❌ Échec de la vérification d\'authentification:', error)
          apiService.logout()
          setIsAuthenticated(false)
          addNotification('error', 'Erreur d\'authentification')
        }
      } else {
        console.log('❌ Aucun token d\'authentification trouvé')
      }
      setIsLoading(false)
    }

    checkAuth()
  }, [])

  // Gestion des messages WebSocket
  useEffect(() => {
    if (lastMessage) {
      try {
        const data = JSON.parse(lastMessage.data)
        console.log('📡 Message WebSocket reçu:', data)
        
        if (data.type === 'notification') {
          addNotification(data.level || 'info', data.message)
        }
        
        if (data.type === 'real_time_update') {
          console.log('⚡ Mise à jour temps réel:', data.data)
        }
      } catch (error) {
        console.error('❌ Erreur parsing message WebSocket:', error)
      }
    }
  }, [lastMessage])

  // Gestion de la connexion WebSocket
  useEffect(() => {
    if (isConnected) {
      console.log('📡 WebSocket connecté')
      addNotification('success', 'Connexion temps réel établie')
    } else {
      console.log('📡 WebSocket déconnecté')
      if (isAuthenticated) {
        addNotification('warning', 'Connexion temps réel perdue')
      }
    }
  }, [isConnected, isAuthenticated])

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

  const handleLogin = async (credentials: { email: string; password: string }) => {
    try {
      console.log('🔐 Tentative de connexion...')
      const { user: userData } = await apiService.login(credentials)
      setUser(userData)
      setIsAuthenticated(true)
      setError(null)
      addNotification('success', `Bienvenue ${userData.email}`)
      console.log('✅ Connexion réussie')
    } catch (error) {
      console.error('❌ Erreur de connexion:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erreur de connexion'
      setError(errorMessage)
      addNotification('error', errorMessage)
    }
  }

  const handleLogout = () => {
    console.log('👋 Déconnexion...')
    apiService.logout()
    setUser(null)
    setIsAuthenticated(false)
    setActiveSection('dashboard')
    addNotification('info', 'Déconnexion effectuée')
  }

  const handleSectionChange = (section: string) => {
    if (section in routes) {
      console.log('🔄 Navigation vers:', section)
      setActiveSection(section as RouteKey)
    } else {
      console.warn('⚠️ Section inconnue:', section)
    }
  }

  // Rendu du composant de page actuel
  const renderCurrentPage = () => {
    const PageComponent = routes[activeSection]
    
    if (!PageComponent) {
      console.error('❌ Composant de page non trouvé pour:', activeSection)
      return (
        <div className="flex-1 p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Page non trouvée</h2>
            <p className="text-gray-600">La section "{activeSection}" n'existe pas.</p>
          </div>
        </div>
      )
    }

    return (
      <div className="flex-1 overflow-auto">
        <PageComponent />
      </div>
    )
  }

  // Écran de chargement
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Écran de connexion
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Network Monitoring
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Connectez-vous pour accéder au dashboard
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={(e) => {
            e.preventDefault()
            const formData = new FormData(e.currentTarget)
            handleLogin({
              email: formData.get('email') as string,
              password: formData.get('password') as string
            })
          }}>
            <div className="rounded-md shadow-sm -space-y-px">
              <div>
                <input
                  name="email"
                  type="email"
                  required
                  className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Email"
                  defaultValue="admin@example.com"
                />
              </div>
              <div>
                <input
                  name="password"
                  type="password"
                  required
                  className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Mot de passe"
                  defaultValue="admin123"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-sm text-center">{error}</div>
            )}

            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Se connecter
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // Interface principale
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          user={user}
          onLogout={handleLogout}
          isConnected={isConnected}
        />

        {/* Contenu principal */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Panel de notifications */}
          {notifications.length > 0 && (
            <NotificationPanel 
              notifications={notifications}
              onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
            />
          )}

          {/* Page courante */}
          {renderCurrentPage()}
        </main>
      </div>
    </div>
  )
}
