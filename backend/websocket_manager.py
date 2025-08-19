from fastapi import WebSocket
import json
import asyncio
from typing import List

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.is_broadcasting = False

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"📡 Nouvelle connexion WebSocket: {len(self.active_connections)} clients connectés")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        print(f"📡 Connexion WebSocket fermée: {len(self.active_connections)} clients connectés")

    async def send_personal_message(self, message: str, websocket: WebSocket):
        try:
            await websocket.send_text(message)
        except Exception as e:
            print(f"Erreur lors de l'envoi du message personnel: {e}")

    async def broadcast(self, message: str):
        """Diffuser un message à tous les clients connectés"""
        if not self.active_connections:
            return
            
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception as e:
                print(f"Erreur lors de la diffusion: {e}")
                disconnected.append(connection)
        
        # Nettoyer les connexions fermées
        for connection in disconnected:
            if connection in self.active_connections:
                self.active_connections.remove(connection)

manager = ConnectionManager()
