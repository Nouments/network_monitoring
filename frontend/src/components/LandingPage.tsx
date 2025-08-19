import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function LandingPage() {
  const [isVisible, setIsVisible] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    // Animation d'entrée
    setIsVisible(true)
    
    // Redirection automatique après 3 secondes
    const timer = setTimeout(() => {
      navigate('/login')
    }, 3000)

    return () => clearTimeout(timer)
  }, [navigate])

  const handleClick = () => {
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center relative overflow-hidden">
      {/* Particules animées en arrière-plan */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full opacity-20 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>

      {/* Contenu principal */}
      <div 
        className={`text-center z-10 transform transition-all duration-1000 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
        }`}
      >
        {/* Logo animé */}
        <div className="mb-8">
          <div className="inline-block relative">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-4 mx-auto animate-bounce">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
            </div>
            {/* Cercles animés autour du logo */}
            <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
              <div className="w-32 h-32 border-2 border-white border-opacity-30 rounded-full"></div>
            </div>
            <div className="absolute inset-0 animate-spin" style={{ animationDuration: '2s', animationDirection: 'reverse' }}>
              <div className="w-40 h-40 border border-white border-opacity-20 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Titre avec animation de frappe */}
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
          <span className="inline-block animate-pulse">Network</span>
          <br />
          <span 
            className="inline-block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent"
            style={{ animationDelay: '0.5s' }}
          >
            Monitoring
          </span>
        </h1>

        {/* Sous-titre */}
        <p 
          className={`text-xl text-blue-200 mb-8 transform transition-all duration-1000 delay-500 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          Surveillance réseau en temps réel
        </p>

        {/* Indicateurs de chargement */}
        <div 
          className={`mb-8 transform transition-all duration-1000 delay-700 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          <div className="flex justify-center space-x-2 mb-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-3 h-3 bg-white rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
          <p className="text-blue-300 text-sm">Initialisation du système...</p>
        </div>

        {/* Bouton d'accès rapide */}
        <button
          onClick={handleClick}
          className={`group px-8 py-3 bg-white text-blue-900 rounded-full font-semibold transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
          style={{ transitionDelay: '1s' }}
        >
          <span className="flex items-center">
            Accéder au système
            <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </span>
        </button>

        {/* Compteur de redirection */}
        <p 
          className={`text-blue-300 text-sm mt-4 transform transition-all duration-1000 delay-1000 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          Redirection automatique dans 3 secondes...
        </p>
      </div>

      {/* Effet de grille en arrière-plan */}
      <div className="absolute inset-0 opacity-5">
        <div className="grid grid-cols-12 gap-4 h-full">
          {[...Array(144)].map((_, i) => (
            <div 
              key={i} 
              className="border border-white animate-pulse"
              style={{ 
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
