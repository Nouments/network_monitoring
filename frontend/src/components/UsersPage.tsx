import { useState, useEffect } from 'react'
import { Users, UserPlus, Activity, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { useWebSocket } from '../hooks/use-websocket'
import { apiService, type UsersStats } from '../lib/api'

export function UsersPage() {
  const [usersStats, setUsersStats] = useState<UsersStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // WebSocket pour les mises à jour temps réel
  const { lastMessage } = useWebSocket('ws://localhost:8000/ws')

  useEffect(() => {
    loadUsersStats()
  }, [])

  // Traitement des messages WebSocket
  useEffect(() => {
    if (lastMessage) {
      try {
        console.log('👥 UsersPage - Message WebSocket reçu:', lastMessage)
        
        if (lastMessage.type === 'user_stats_update' && lastMessage.data) {
          console.log('👥 Mise à jour stats utilisateurs:', lastMessage.data)
          setUsersStats(lastMessage.data)
        }
        
      } catch (error) {
        console.error('❌ Erreur traitement WebSocket utilisateurs:', error)
        console.log('❌ Message problématique:', lastMessage)
      }
    }
  }, [lastMessage])

  const loadUsersStats = async () => {
    try {
      console.log('👥 Chargement des statistiques utilisateurs...')
      setIsLoading(true)
      
      const stats = await apiService.getUsersStats()
      setUsersStats(stats)
      console.log('✅ Statistiques utilisateurs chargées:', stats)
    } catch (error) {
      console.error('❌ Erreur lors du chargement des stats utilisateurs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Utilisateurs</h1>
        <p className="text-gray-600">Statistiques et analyse de l'activité utilisateur</p>
      </div>

      {/* Statistiques utilisateurs */}
      {usersStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Utilisateurs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usersStats.total_users}</div>
              <p className="text-xs text-muted-foreground">
                Utilisateurs enregistrés
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Actifs Aujourd'hui</CardTitle>
              <Activity className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{usersStats.active_today}</div>
              <p className="text-xs text-muted-foreground">
                Connexions aujourd'hui
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Nouveaux cette semaine</CardTitle>
              <UserPlus className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{usersStats.new_this_week}</div>
              <p className="text-xs text-muted-foreground">
                Nouveaux utilisateurs
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Croissance</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                +{usersStats.user_growth.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Par rapport au mois dernier
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Informations supplémentaires */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Activité Récente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="text-sm font-medium">Connexions réussies</p>
                  <p className="text-xs text-gray-500">Dernières 24h</p>
                </div>
                <div className="text-lg font-bold text-green-600">
                  {usersStats?.active_today || 0}
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="text-sm font-medium">Nouveaux utilisateurs</p>
                  <p className="text-xs text-gray-500">Cette semaine</p>
                </div>
                <div className="text-lg font-bold text-blue-600">
                  {usersStats?.new_this_week || 0}
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="text-sm font-medium">Taux de croissance</p>
                  <p className="text-xs text-gray-500">Mensuel</p>
                </div>
                <div className="text-lg font-bold text-purple-600">
                  +{usersStats?.user_growth.toFixed(1) || 0}%
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Analyse Utilisateurs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Utilisateurs actifs</span>
                  <span>{Math.round(((usersStats?.active_today || 0) / (usersStats?.total_users || 1)) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{width: `${Math.round(((usersStats?.active_today || 0) / (usersStats?.total_users || 1)) * 100)}%`}}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Nouveaux utilisateurs</span>
                  <span>{Math.round(((usersStats?.new_this_week || 0) / (usersStats?.total_users || 1)) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{width: `${Math.round(((usersStats?.new_this_week || 0) / (usersStats?.total_users || 1)) * 100)}%`}}
                  ></div>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600">
                  Le système surveille {usersStats?.total_users || 0} utilisateurs avec une croissance de {usersStats?.user_growth.toFixed(1) || 0}% ce mois-ci.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
