import { Settings, Database, Wifi, Shield } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { apiService } from '../lib/api'
import { useState } from 'react'

export function SettingsPage() {
  const [isSimulationRunning, setIsSimulationRunning] = useState(true)

  const handleStartSimulation = async () => {
    try {
      console.log('🚀 Démarrage de la simulation...')
      await apiService.startSimulation()
      setIsSimulationRunning(true)
      console.log('✅ Simulation démarrée')
    } catch (error) {
      console.error('❌ Erreur démarrage simulation:', error)
    }
  }

  const handleStopSimulation = async () => {
    try {
      console.log('⏹️ Arrêt de la simulation...')
      await apiService.stopSimulation()
      setIsSimulationRunning(false)
      console.log('✅ Simulation arrêtée')
    } catch (error) {
      console.error('❌ Erreur arrêt simulation:', error)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Paramètres Système</h1>
        <p className="text-gray-600">Configuration et contrôle du système de monitoring</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contrôle de la simulation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Simulation de Données</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="text-sm font-medium">Statut de la simulation</p>
                <p className="text-xs text-gray-500">
                  {isSimulationRunning ? 'Génération de données actives' : 'Simulation arrêtée'}
                </p>
              </div>
              <div className={`w-3 h-3 rounded-full ${isSimulationRunning ? 'bg-green-500' : 'bg-red-500'}`}></div>
            </div>
            
            <div className="flex space-x-2">
              <Button 
                onClick={handleStartSimulation}
                disabled={isSimulationRunning}
                className="flex-1"
              >
                Démarrer Simulation
              </Button>
              <Button 
                onClick={handleStopSimulation}
                disabled={!isSimulationRunning}
                variant="outline"
                className="flex-1"
              >
                Arrêter Simulation
              </Button>
            </div>
            
            <p className="text-xs text-gray-500">
              La simulation génère des données de connexion, événements de sécurité et métriques temps réel toutes les 5 secondes.
            </p>
          </CardContent>
        </Card>

        {/* Configuration réseau */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Wifi className="h-5 w-5" />
              <span>Configuration Réseau</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Serveur Backend</span>
                <span className="text-green-600">Connecté</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>WebSocket</span>
                <span className="text-green-600">Actif</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Base de données</span>
                <span className="text-green-600">Opérationnelle</span>
              </div>
            </div>
            
            <div className="pt-3 border-t">
              <p className="text-xs text-gray-500">
                Backend: http://localhost:8000<br />
                WebSocket: ws://localhost:8000/ws<br />
                Frontend: http://localhost:3000
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Sécurité */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Paramètres de Sécurité</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Authentification JWT</span>
                <span className="text-green-600">Activée</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Surveillance intrusions</span>
                <span className="text-green-600">Active</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Logs de sécurité</span>
                <span className="text-green-600">Activés</span>
              </div>
            </div>
            
            <Button variant="outline" className="w-full">
              Exporter Logs de Sécurité
            </Button>
          </CardContent>
        </Card>

        {/* Informations système */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Informations Système</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Version Frontend</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Version Backend</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Uptime Système</span>
                <span>99.9%</span>
              </div>
            </div>
            
            <div className="pt-3 border-t">
              <p className="text-xs text-gray-500">
                Système de monitoring réseau développé avec React, TypeScript, FastAPI et SQLite.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
