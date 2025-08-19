import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiService } from '../lib/api'
import { Shield, Network, Eye, EyeOff, Monitor, Server, Lock } from 'lucide-react'

export function LoginPage() {
  const [credentials, setCredentials] = useState({ email: 'noums@gmail.com', password: 'noums' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      console.log('🔐 Tentative de connexion:', credentials.email)
      await apiService.login(credentials)
      console.log('✅ Connexion réussie, redirection vers dashboard')
      navigate('/dashboard')
    } catch (error) {
      console.error('❌ Erreur de connexion:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erreur de connexion'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-800 flex">
      {/* Section gauche - Branding et informations */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12">
        <div className="max-w-lg text-white">
          <div className="flex items-center mb-8">
            <div className="p-3 bg-white/10 rounded-lg mr-4">
              <Network className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold">SecureNet</h1>
          </div>
          
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Surveillez votre réseau en temps réel
          </h2>
          
          <p className="text-lg mb-8 text-blue-100">
            Plateforme complète de monitoring réseau avec analytics avancés, 
            détection d'intrusions et tableaux de bord interactifs.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center">
              <Shield className="w-5 h-5 mr-3 text-green-400" />
              <span>Sécurité renforcée avec authentification multi-facteurs</span>
            </div>
            <div className="flex items-center">
              <Monitor className="w-5 h-5 mr-3 text-blue-400" />
              <span>Monitoring temps réel 24/7</span>
            </div>
            <div className="flex items-center">
              <Server className="w-5 h-5 mr-3 text-purple-400" />
              <span>Analytics avancés et rapports détaillés</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section droite - Formulaire de connexion */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl mb-4">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Connexion Sécurisée
              </h2>
              <p className="text-gray-600">
                Accédez à votre tableau de bord de monitoring
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm flex items-center">
                  <Shield className="w-4 h-4 mr-2" />
                  {error}
                </p>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900"
                  placeholder="votre.email@entreprise.com"
                  value={credentials.email}
                  onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="password"
                name="password"
                type="password"
                required
                className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Mot de passe"
                value={credentials.password}
                onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Connexion...
                </div>
              ) : (
                'Se connecter'
              )}
            </button>
          </div>

          <div className="text-center text-sm text-gray-500">
            <p>Démonstration - Utilisez les identifiants pré-remplis</p>
          </div>
        </form>
      </div>
    </div>
  )
}
