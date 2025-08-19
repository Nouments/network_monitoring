import React, { useState, useEffect } from 'react'
import { Play, Square, RefreshCw, CheckCircle, XCircle } from 'lucide-react'

interface BackendControlProps {
  onStatusChange?: (isRunning: boolean) => void
}

export const BackendControl: React.FC<BackendControlProps> = ({ onStatusChange }) => {
  const [isRunning, setIsRunning] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [lastCheck, setLastCheck] = useState<Date | null>(null)

  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/', {
        method: 'GET',
        mode: 'cors'
      })
      const isUp = response.ok
      setIsRunning(isUp)
      setLastCheck(new Date())
      onStatusChange?.(isUp)
      return isUp
    } catch (error) {
      setIsRunning(false)
      setLastCheck(new Date())
      onStatusChange?.(false)
      return false
    }
  }

  const startBackend = async () => {
    setIsStarting(true)
    try {
      // Note: Dans un vrai environnement, cela nécessiterait un service côté serveur
      // pour démarrer le backend Python. Ici, nous simulons juste la vérification
      console.log('Attempting to start backend...')
      
      // Attendre un peu puis vérifier
      setTimeout(async () => {
        await checkBackendStatus()
        setIsStarting(false)
      }, 2000)
      
    } catch (error) {
      console.error('Failed to start backend:', error)
      setIsStarting(false)
    }
  }

  useEffect(() => {
    // Vérifier le statut au démarrage
    checkBackendStatus()
    
    // Vérifier périodiquement
    const interval = setInterval(checkBackendStatus, 10000) // toutes les 10 secondes
    
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 ${isRunning ? 'text-green-600' : 'text-red-600'}`}>
            {isRunning ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <XCircle className="w-5 h-5" />
            )}
            <span className="font-medium">
              Backend Status: {isRunning ? 'Running' : 'Stopped'}
            </span>
          </div>
          
          {lastCheck && (
            <span className="text-xs text-gray-500">
              Last checked: {lastCheck.toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={checkBackendStatus}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-1"
          >
            <RefreshCw className="w-4 h-4" />
            Check
          </button>
          
          {!isRunning && (
            <button
              onClick={startBackend}
              disabled={isStarting}
              className={`px-3 py-1 text-sm rounded-md transition-colors flex items-center gap-1 ${
                isStarting 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isStarting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Start Backend
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {!isRunning && (
        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-yellow-800">
            <strong>Backend not running.</strong> To start the backend manually, run:
          </p>
          <code className="block mt-2 p-2 bg-gray-800 text-green-400 rounded text-sm">
            cd backend && python main.py
          </code>
        </div>
      )}
    </div>
  )
}
