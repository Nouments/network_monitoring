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
                    new_log = self.generate_random_log()
                    db_manager.add_connection_log(
                        new_log["user"],
                        new_log["ip"],
                        new_log["location"],
                        new_log["device"],
                        new_log["status"],
                        new_log["duration"]
                    )
                    
                    await self.broadcast({
                        "type": "new_connection",
                        "data": new_log,
                        "timestamp": datetime.now().isoformat()
                    })
                
                await asyncio.sleep(5)  # Mise à jour toutes les 5 secondes
                
            except Exception as e:
                print(f"Erreur lors de la diffusion: {e}")
                await asyncio.sleep(5)
        
        self.is_broadcasting = False

    def generate_random_log(self) -> Dict[str, Any]:
        """Génère un log de connexion aléatoire pour la simulation"""
        users = ["jean.dupont@email.com", "marie.martin@company.fr", "pierre.bernard@test.com", "sophie.durand@example.fr"]
        locations = ["Paris, France", "Lyon, France", "Marseille, France", "Toulouse, France", "Nice, France"]
        devices = ["Desktop", "Mobile", "Tablet", "Laptop"]
        statuses = ["success", "failed", "blocked"]
        
        return {
            "id": str(random.randint(1000, 9999)),
            "user": random.choice(users),
            "ip": f"192.168.1.{random.randint(1, 255)}",
            "location": random.choice(locations),
            "device": random.choice(devices),
            "status": random.choice(statuses),
            "duration": f"{random.randint(1, 5)}h {random.randint(1, 59)}m",
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }

    def stop_broadcasting(self):
        """Arrête la diffusion automatique"""
        self.is_broadcasting = False

manager = ConnectionManager()
