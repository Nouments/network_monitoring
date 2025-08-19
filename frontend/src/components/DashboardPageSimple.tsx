export function DashboardPageSimple() {
  console.log('📊 DashboardPageSimple rendu')
  
  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Réseau - TEST</h1>
        <p className="text-gray-600">Le dashboard fonctionne ! Données en temps réel ci-dessous.</p>
      </div>

      {/* Cartes statistiques simplifiées */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-blue-600">Connexions Totales</h3>
          <p className="text-3xl font-bold text-blue-600">1,250</p>
          <p className="text-sm text-gray-500">Toutes les connexions</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-green-600">Connexions Réussies</h3>
          <p className="text-3xl font-bold text-green-600">1,180</p>
          <p className="text-sm text-gray-500">Connexions valides</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-red-600">Connexions Échouées</h3>
          <p className="text-3xl font-bold text-red-600">45</p>
          <p className="text-sm text-gray-500">Tentatives échouées</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2 text-orange-600">Connexions Bloquées</h3>
          <p className="text-3xl font-bold text-orange-600">25</p>
          <p className="text-sm text-gray-500">Sécurité activée</p>
        </div>
      </div>

      {/* Métriques temps réel */}
      <div className="mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">⚡ Métriques Temps Réel</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">42</div>
              <div className="text-sm text-gray-600">Connexions Actives</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">85.6 Mbps</div>
              <div className="text-sm text-gray-600">Bande Passante</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded">
              <div className="text-2xl font-bold text-yellow-600">12 ms</div>
              <div className="text-sm text-gray-600">Latence</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded">
              <div className="text-2xl font-bold text-purple-600">99.9%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* Simuler des graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">📊 Trafic Réseau</h3>
          <div className="h-64 flex items-center justify-center bg-gradient-to-r from-blue-50 to-blue-100 rounded">
            <div className="text-center">
              <div className="text-4xl mb-2">📈</div>
              <p className="text-blue-600 font-medium">Graphique Trafic Réseau</p>
              <p className="text-sm text-gray-500">Données en temps réel</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">🔗 Statut des Connexions</h3>
          <div className="h-64 flex items-center justify-center bg-gradient-to-r from-green-50 to-green-100 rounded">
            <div className="text-center">
              <div className="text-4xl mb-2">🟢</div>
              <p className="text-green-600 font-medium">Statut Connexions</p>
              <p className="text-sm text-gray-500">94% de réussite</p>
            </div>
          </div>
        </div>
      </div>

      {/* Message de simulation */}
      <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
        <div className="flex">
          <div className="text-green-400 mr-3">✅</div>
          <div>
            <h4 className="font-medium text-green-800">Système Opérationnel</h4>
            <p className="text-green-700 text-sm">
              Le dashboard affiche des données simulées. Le backend génère des données en temps réel toutes les 2-5 secondes.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
