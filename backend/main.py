from fastapi import FastAPI, Query, HTTPException, Depends, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
import random
import asyncio
import json
from database import DatabaseManager
from auth import AuthManager, get_current_user, auth_manager
from websocket_manager import manager
from typing import Optional
from pydantic import BaseModel

app = FastAPI(title="Network Monitoring API", version="1.0.0")

db = DatabaseManager()

# Démarrer la simulation automatiquement
print("🚀 Démarrage de la simulation de données...")
db.start_simulation()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# Modèles Pydantic pour les requêtes
class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str

@app.get("/")
def read_root():
    return {"message": "🚀 API de monitoring des connexions active !", "status": "connected"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    print(f"🔌 Nouvelle connexion WebSocket: {websocket.client}")
    
    # Démarrer la diffusion automatique si ce n'est pas déjà fait
    if not manager.is_broadcasting:
        asyncio.create_task(broadcast_real_time_data())
        manager.is_broadcasting = True
    
    try:
        while True:
            # Garder la connexion ouverte
            data = await websocket.receive_text()
            print(f"📨 Message WebSocket reçu: {data}")
            # Echo pour maintenir la connexion
            await manager.send_personal_message(f"Echo: {data}", websocket)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        print(f"🔌 Connexion WebSocket fermée: {websocket.client}")

@app.post("/api/auth/login")
def login(request: LoginRequest):
    user = auth_manager.authenticate_user(request.email, request.password)
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Email ou mot de passe incorrect"
        )
    
    access_token_expires = timedelta(minutes=30)
    access_token = auth_manager.create_access_token(
        data={"sub": user["email"]}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@app.post("/api/auth/register")
def register(request: RegisterRequest):
    success = auth_manager.register_user(request.email, request.password)
    if not success:
        raise HTTPException(
            status_code=400,
            detail="Un utilisateur avec cet email existe déjà"
        )
    
    return {"message": "Utilisateur créé avec succès"}

@app.get("/api/auth/me")
def get_current_user_info(current_user: dict = Depends(get_current_user)):
    return current_user

@app.get("/api/stats")
def get_connection_stats(current_user: dict = Depends(get_current_user)):
    stats = db.get_network_stats()
    print(f"📊 API /stats appelée: {stats}")
    return stats

@app.get("/api/connection-logs")
def get_connection_logs(
    limit: int = Query(15, description="Nombre de logs à retourner"),
    status: Optional[str] = Query(None, description="Filtrer par statut (success, failed, blocked)"),
    user: Optional[str] = Query(None, description="Filtrer par utilisateur"),
    current_user: dict = Depends(get_current_user)
):
    connections = db.get_connection_logs(limit=limit, status_filter=status, user_filter=user)
    print(f"📋 API /connection-logs appelée: {len(connections)} connexions")
    return connections

@app.get("/api/connections")
def get_connection_logs_alias(
    limit: int = Query(15, description="Nombre de logs à retourner"),
    status: Optional[str] = Query(None, description="Filtrer par statut (success, failed, blocked)"),
    user: Optional[str] = Query(None, description="Filtrer par utilisateur"),
    current_user: dict = Depends(get_current_user)
):
    connections = db.get_connection_logs(limit=limit, status_filter=status, user_filter=user)
    print(f"📋 API /connections appelée: {len(connections)} connexions")
    return connections

@app.get("/api/security/events")
def get_security_events(
    limit: int = Query(20, description="Nombre d'événements à retourner"),
    current_user: dict = Depends(get_current_user)
):
    events = db.get_security_events(limit=limit)
    print(f"🔒 API /security/events appelée: {len(events)} événements")
    return events

@app.get("/api/metrics/realtime")
def get_real_time_metrics(current_user: dict = Depends(get_current_user)):
    metrics = db.get_real_time_metrics()
    print(f"⚡ API /metrics/realtime appelée: {metrics}")
    return metrics

@app.get("/api/users/stats")
def get_users_statistics(current_user: dict = Depends(get_current_user)):
    stats = db.get_users_stats()
    print(f"👥 API /users/stats appelée: {stats}")
    return stats

@app.post("/api/connections")
def add_connection_log(
    user_email: str,
    ip_address: str,
    location: str,
    device: str,
    status: str,
    duration: str,
    current_user: dict = Depends(get_current_user)
):
    db.add_connection_log(user_email, ip_address, location, device, status, duration)
    print(f"📝 Nouveau log de connexion ajouté: {user_email} - {status}")
    return {"message": "Log de connexion ajouté avec succès"}

# Route pour démarrer/arrêter la simulation
@app.post("/api/simulation/start")
def start_simulation(current_user: dict = Depends(get_current_user)):
    db.start_simulation()
    print("🚀 Simulation démarrée via API")
    return {"message": "Simulation démarrée"}

@app.post("/api/simulation/stop")
def stop_simulation(current_user: dict = Depends(get_current_user)):
    db.stop_simulation()
    print("⏹️ Simulation arrêtée via API")
    return {"message": "Simulation arrêtée"}

@app.get("/api/simulation/status")
def get_simulation_status():
    return {"running": db._simulation_running}

# Mise à jour du WebSocket pour diffuser les données temps réel
async def broadcast_real_time_data():
    """Diffuser les données temps réel via WebSocket avec intervalles différents"""
    import time
    
    while True:
        try:
            current_time = time.time()
            
            if manager.active_connections:
                # Métriques temps réel toutes les 2 secondes
                metrics = db.get_real_time_metrics()
                if metrics:
                    await manager.broadcast(json.dumps({
                        "type": "real_time_metrics",
                        "data": metrics,
                        "timestamp": datetime.now().isoformat()
                    }))
                    print(f"📡 Métriques temps réel: {metrics['active_connections']} connexions")
                
                # Stats réseau toutes les 3 secondes
                if int(current_time) % 3 == 0:
                    stats = db.get_network_stats()
                    if stats:
                        await manager.broadcast(json.dumps({
                            "type": "stats_update",
                            "data": stats,
                            "timestamp": datetime.now().isoformat()
                        }))
                        print(f"📊 Stats réseau diffusées")
                
                # Événements de sécurité toutes les 5 secondes
                if int(current_time) % 5 == 0:
                    security_events = db.get_security_events(limit=5)
                    if security_events:
                        await manager.broadcast(json.dumps({
                            "type": "security_events",
                            "data": security_events,
                            "timestamp": datetime.now().isoformat()
                        }))
                        print(f"🔒 Sécurité: {len(security_events)} événements diffusés")
                
                # Nouvelles connexions toutes les 4 secondes
                if int(current_time) % 4 == 0:
                    recent_connections = db.get_connection_logs(limit=10)
                    if recent_connections:
                        await manager.broadcast(json.dumps({
                            "type": "connections_update",
                            "data": recent_connections,
                            "timestamp": datetime.now().isoformat()
                        }))
                        print(f"📋 Connexions: {len(recent_connections)} entrées diffusées")
                
                # Stats utilisateurs toutes les 8 secondes
                if int(current_time) % 8 == 0:
                    user_stats = db.get_users_stats()
                    if user_stats:
                        await manager.broadcast(json.dumps({
                            "type": "user_stats_update",
                            "data": user_stats,
                            "timestamp": datetime.now().isoformat()
                        }))
                        print(f"� Stats utilisateurs diffusées")
            
            await asyncio.sleep(2)  # Boucle principale toutes les 2 secondes
            
        except Exception as e:
            print(f"❌ Erreur diffusion WebSocket: {e}")
            await asyncio.sleep(2)

if __name__ == "__main__":
    import uvicorn
    print("🚀 Démarrage du serveur de monitoring des connexions...")
    print("📊 Simulation de données en cours...")
    print("🔧 Endpoints disponibles:")
    print("   GET  /api/stats - Statistiques réseau")
    print("   GET  /api/connections - Logs de connexion")
    print("   GET  /api/security/events - Événements de sécurité")
    print("   GET  /api/metrics/realtime - Métriques temps réel")
    print("   GET  /api/users/stats - Statistiques utilisateurs")
    print("   POST /api/simulation/start - Démarrer simulation")
    print("   POST /api/simulation/stop - Arrêter simulation")
    print("   WS   /ws - WebSocket temps réel")
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
