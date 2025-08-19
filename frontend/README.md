# Network Monitor React App

Un projet React TypeScript avec Tailwind CSS pour la surveillance réseau en temps réel.

## 🚀 Fonctionnalités

- **Interface React moderne** avec TypeScript
- **Styling avec Tailwind CSS** - Design responsive et moderne
- **WebSocket en temps réel** - Hook personnalisé pour les connexions WebSocket
- **Composants réutilisables** - Architecture modulaire
- **Gestion des états** - États de connexion et gestion des erreurs
- **Hot Module Replacement** - Développement rapide avec Vite

## 🛠️ Technologies utilisées

- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS
- Lucide React (icônes)
- Recharts (graphiques)
- WebSocket API

## 📦 Installation

```bash
npm install
```

## 🏃‍♂️ Développement

```bash
npm run dev
```

Le serveur de développement démarre sur `http://localhost:5173`

## 🏗️ Build

```bash
npm run build
```

## 🧪 Linting

```bash
npm run lint
```

## 📁 Structure du projet

```
src/
├── components/          # Composants React
│   └── NetworkMonitor.tsx
├── hooks/              # Hooks personnalisés
│   └── use-websocket.tsx
├── lib/                # Utilitaires
│   └── utils.ts
├── App.tsx            # Composant principal
└── main.tsx           # Point d'entrée
```

## 🔌 WebSocket

Le projet inclut un hook `useWebSocket` qui gère :
- Connexion automatique
- Reconnexion automatique
- Gestion des erreurs
- Messages en temps réel

Usage :
```tsx
const { isConnected, lastMessage, sendMessage } = useWebSocket('ws://localhost:8000/ws')
```

## 🎨 Styling

Utilise Tailwind CSS pour un styling moderne et responsive. Les utilitaires CSS sont disponibles via la fonction `cn()` dans `lib/utils.ts`.

## 🚀 Déploiement

Le projet peut être déployé sur n'importe quelle plateforme supportant les sites statiques (Vercel, Netlify, etc.)
