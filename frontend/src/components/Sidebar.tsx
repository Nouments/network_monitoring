import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../lib/utils'
import { 
  Activity, 
  BarChart3, 
  Network, 
  Settings, 
  Shield, 
  Users,
  Menu,
  X,
  LogOut,
  Wifi,
  WifiOff
} from 'lucide-react'

interface SidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
  user?: { email: string } | null
  onLogout?: () => void
  isConnected?: boolean
}

const menuItems = [
  { id: 'dashboard', label: 'Tableau de bord', icon: BarChart3, path: '/dashboard' },
  { id: 'connections', label: 'Connexions', icon: Network, path: '/connections' },
  { id: 'security', label: 'Sécurité', icon: Shield, path: '/security' },
  { id: 'users', label: 'Utilisateurs', icon: Users, path: '/users' },
  { id: 'settings', label: 'Paramètres', icon: Settings, path: '/settings' },
]

export function Sidebar({ activeSection, onSectionChange, user, onLogout, isConnected }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true)
  const navigate = useNavigate()

  const handleMenuClick = (item: typeof menuItems[0]) => {
    console.log('📍 Navigation vers:', item.path)
    navigate(item.path)
    onSectionChange(item.id)
    
    // Fermer le menu mobile après sélection
    if (window.innerWidth < 1024) {
      setIsOpen(false)
    }
  }

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 bg-gray-900 text-white rounded-md"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "h-full w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out lg:transform-none",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-center h-16 bg-gray-800 border-b border-gray-700">
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 text-blue-400" />
              <h1 className="text-xl font-bold">Network Monitor</h1>
            </div>
          </div>

          {/* Status WebSocket */}
          <div className="px-4 py-2 bg-gray-800 border-b border-gray-700">
            <div className="flex items-center gap-2 text-xs">
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 text-green-400" />
                  <span className="text-green-400">Temps réel actif</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-400" />
                  <span className="text-red-400">Hors ligne</span>
                </>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = activeSection === item.id
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
                    isActive 
                      ? "bg-blue-600 text-white" 
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              )
            })}
          </nav>

          {/* User info et logout */}
          {user && (
            <div className="p-4 border-t border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">
                    {user.email.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-medium text-white">{user.email}</div>
                  <div className="text-xs text-gray-400">Administrateur</div>
                </div>
              </div>
              
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-gray-300 hover:bg-gray-800 hover:text-white rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm">Déconnexion</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
