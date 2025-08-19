import React, { useState } from 'react'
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
  LogOut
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
    onSectionChange(item.id) // Pour compatibilité
  }

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-md bg-white shadow-md border"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-center h-16 bg-gray-800 border-b border-gray-700">
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 text-blue-400" />
              <h1 className="text-xl font-bold">Network Monitor</h1>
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
                      setIsOpen(false)
                    }
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors",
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

          {/* Footer */}
          <div className="p-4 border-t border-gray-700">
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span>Système actif</span>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
