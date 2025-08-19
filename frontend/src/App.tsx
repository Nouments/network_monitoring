import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { LandingPage } from './components/LandingPage'
import { LoginPage } from './components/LoginPage'
import { DashboardLayout } from './components/DashboardLayout'
import { DashboardPage } from './components/DashboardPage'
import { ConnectionsPage } from './components/ConnectionsPage'
import { SecurityPage } from './components/SecurityPage'
import { UsersPage } from './components/UsersPage'
import { SettingsPage } from './components/SettingsPage'
import { apiService } from './lib/api'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!apiService.isAuthenticated()) {
    console.log('🚫 Accès non autorisé - redirection vers login')
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

function App() {
  console.log('🚀 Initialisation de l\'application Network Monitoring')

  return (
    <Router>
      <Routes>
        {/* Route de landing page */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Route de connexion */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Routes protégées avec layout */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout>
              <DashboardPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/connections" element={
          <ProtectedRoute>
            <DashboardLayout>
              <ConnectionsPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/security" element={
          <ProtectedRoute>
            <DashboardLayout>
              <SecurityPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/users" element={
          <ProtectedRoute>
            <DashboardLayout>
              <UsersPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/settings" element={
          <ProtectedRoute>
            <DashboardLayout>
              <SettingsPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Route de fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App
