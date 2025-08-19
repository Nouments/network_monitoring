import sqlite3
from datetime import datetime, timedelta
import random
import threading
import time
from typing import List, Dict, Any

class DatabaseManager:
    def __init__(self, db_path: str = "network_monitoring.db"):
        self.db_path = db_path
        self.init_database()
        self._simulation_running = False
        self._simulation_thread = None
    
    def init_database(self):
        """Initialise la base de données avec les tables nécessaires"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Table des utilisateurs
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Table des logs de connexion
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS connection_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                ip_address TEXT NOT NULL,
                location TEXT,
                device TEXT,
                status TEXT NOT NULL,
                duration TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_email) REFERENCES users (email)
            )
        ''')
        
        # Table des statistiques
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS network_stats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                active_connections INTEGER,
                total_today INTEGER,
                blocked_connections INTEGER,
                bandwidth REAL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Table des événements de sécurité
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS security_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_type TEXT NOT NULL,
                source_ip TEXT NOT NULL,
                target_user TEXT,
                severity TEXT NOT NULL,
                description TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Table des métriques temps réel
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS real_time_metrics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                metric_name TEXT NOT NULL,
                metric_value REAL NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
        
        # Initialiser avec des données de base
        self.populate_initial_data()
    
    def populate_initial_data(self):
        """Populer avec des données initiales"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Utilisateurs de test
        test_users = [
            ('noums@gmail.com', 'noums'),
            ('admin@company.com', 'admin123'),
            ('user1@example.com', 'password1'),
            ('user2@example.com', 'password2'),
            ('security@company.com', 'security123'),
            ('guest@company.com', 'guest'),
            ('developer@company.com', 'dev123'),
            ('manager@company.com', 'manager123')
        ]
        
        for email, password in test_users:
            try:
                cursor.execute('INSERT OR IGNORE INTO users (email, password_hash) VALUES (?, ?)', 
                             (email, password))
            except:
                pass
        
        # Locations et appareils pour la simulation
        self.locations = [
            'Paris, France', 'London, UK', 'New York, USA', 'Tokyo, Japan',
            'Berlin, Germany', 'Sydney, Australia', 'Toronto, Canada',
            'São Paulo, Brazil', 'Mumbai, India', 'Moscow, Russia'
        ]
        
        self.devices = [
            'Desktop - Chrome', 'Mobile - Safari', 'Laptop - Firefox',
            'Tablet - Chrome', 'Desktop - Edge', 'Mobile - Chrome',
            'Laptop - Safari', 'Desktop - Firefox', 'Mobile - Opera'
        ]
        
        self.ip_ranges = [
            '192.168.1.{}', '10.0.0.{}', '172.16.0.{}', 
            '203.0.113.{}', '198.51.100.{}', '185.199.108.{}'
        ]
        
        conn.commit()
        conn.close()
        
    def start_simulation(self):
        """Démarrer la simulation de données"""
        if not self._simulation_running:
            self._simulation_running = True
            self._simulation_thread = threading.Thread(target=self._simulation_loop)
            self._simulation_thread.daemon = True
            self._simulation_thread.start()
            print("🚀 Simulation de données démarrée")
    
    def stop_simulation(self):
        """Arrêter la simulation"""
        self._simulation_running = False
        if self._simulation_thread:
            self._simulation_thread.join()
        print("⏹️ Simulation de données arrêtée")
    
    def _simulation_loop(self):
        """Boucle de simulation des données en arrière-plan"""
        import time
        
        print("🚀 Simulation de données démarrée")
        metrics_counter = 0
        security_counter = 0
        
        while self._simulation_running:
            try:
                # Métriques temps réel toutes les 2 secondes
                if metrics_counter % 1 == 0:  # Toutes les 2 secondes (1 * 2s)
                    self._update_real_time_metrics()
                
                # Connexions toutes les 3 secondes  
                if metrics_counter % 1.5 == 0:  # Environ toutes les 3 secondes
                    self._generate_connection_logs()
                
                # Événements de sécurité toutes les 5 secondes
                if security_counter % 2.5 == 0:  # Environ toutes les 5 secondes
                    self._generate_security_events()
                
                metrics_counter += 1
                security_counter += 1
                
                # Reset des compteurs pour éviter l'overflow
                if metrics_counter > 1000:
                    metrics_counter = 0
                if security_counter > 1000:
                    security_counter = 0
                
                time.sleep(2)  # Boucle principale toutes les 2 secondes
                
            except Exception as e:
                print(f"❌ Erreur dans la simulation: {e}")
                time.sleep(5)
    
    def _generate_connection_logs(self):
        """Générer des logs de connexion aléatoires"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Obtenir les utilisateurs existants
        cursor.execute('SELECT email FROM users')
        users = [row[0] for row in cursor.fetchall()]
        
        # Générer 1-3 nouvelles connexions
        num_connections = random.randint(1, 3)
        
        for _ in range(num_connections):
            user_email = random.choice(users)
            ip_address = random.choice(self.ip_ranges).format(random.randint(1, 254))
            location = random.choice(self.locations)
            device = random.choice(self.devices)
            
            # 85% succès, 10% échec, 5% bloqué
            rand = random.random()
            if rand < 0.85:
                status = 'success'
                duration = f"{random.randint(1, 8)}h {random.randint(1, 59)}m"
            elif rand < 0.95:
                status = 'failed'
                duration = '0m'
            else:
                status = 'blocked'
                duration = '0m'
            
            cursor.execute('''
                INSERT INTO connection_logs 
                (user_email, ip_address, location, device, status, duration)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (user_email, ip_address, location, device, status, duration))
            
            print(f"📝 Nouvelle connexion: {user_email} depuis {ip_address} - {status}")
        
        conn.commit()
        conn.close()
    
    def _generate_security_events(self):
        """Générer des événements de sécurité"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # 20% de chance de générer un événement de sécurité
        if random.random() < 0.2:
            event_types = [
                'failed_login', 'suspicious_activity', 'blocked_ip', 
                'malware_detected', 'unauthorized_access', 'ddos_attempt'
            ]
            
            severities = ['low', 'medium', 'high', 'critical']
            
            event_type = random.choice(event_types)
            source_ip = random.choice(self.ip_ranges).format(random.randint(1, 254))
            severity = random.choice(severities)
            
            descriptions = {
                'failed_login': f'Multiple failed login attempts from {source_ip}',
                'suspicious_activity': f'Unusual network activity detected from {source_ip}',
                'blocked_ip': f'IP {source_ip} has been automatically blocked',
                'malware_detected': f'Potential malware communication from {source_ip}',
                'unauthorized_access': f'Unauthorized access attempt from {source_ip}',
                'ddos_attempt': f'Potential DDoS attack from {source_ip}'
            }
            
            cursor.execute('''
                INSERT INTO security_events 
                (event_type, source_ip, severity, description)
                VALUES (?, ?, ?, ?)
            ''', (event_type, source_ip, severity, descriptions[event_type]))
            
            print(f"🔒 Événement sécurité: {event_type} - {severity} depuis {source_ip}")
        
        conn.commit()
        conn.close()
    
    def _update_real_time_metrics(self):
        """Mettre à jour les métriques temps réel"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        metrics = {
            'active_connections': random.randint(1180, 1320),
            'bandwidth': random.uniform(300, 500),
            'latency': random.uniform(8, 25),
            'uptime': random.uniform(99.5, 99.99),
            'throughput': random.uniform(800, 1200),
            'errors': random.randint(0, 8),
            'cpu_usage': random.uniform(20, 80),
            'memory_usage': random.uniform(50, 90),
            'network_load': random.uniform(30, 70)
        }
        
        # Supprimer les anciennes métriques (garder seulement les 100 dernières)
        cursor.execute('DELETE FROM real_time_metrics WHERE id <= (SELECT MAX(id) - 100 FROM real_time_metrics)')
        
        for metric_name, value in metrics.items():
            cursor.execute('''
                INSERT INTO real_time_metrics (metric_name, metric_value)
                VALUES (?, ?)
            ''', (metric_name, value))
        
        print(f"📊 Métriques mises à jour: {metrics['active_connections']} connexions actives, {metrics['bandwidth']:.1f} Mbps")
        
        conn.commit()
        conn.close()
    
    def _update_network_stats(self):
        """Mettre à jour les statistiques réseau"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Compter les connexions récentes
        cursor.execute('''
            SELECT COUNT(*) FROM connection_logs 
            WHERE timestamp > datetime('now', '-1 hour')
        ''')
        recent_connections = cursor.fetchone()[0]
        
        cursor.execute('''
            SELECT COUNT(*) FROM connection_logs 
            WHERE timestamp > datetime('now', '-1 day')
        ''')
        daily_connections = cursor.fetchone()[0]
        
        cursor.execute('''
            SELECT COUNT(*) FROM connection_logs 
            WHERE status = 'blocked' AND timestamp > datetime('now', '-1 day')
        ''')
        blocked_today = cursor.fetchone()[0]
        
        cursor.execute('''
            INSERT INTO network_stats 
            (active_connections, total_today, blocked_connections, bandwidth)
            VALUES (?, ?, ?, ?)
        ''', (recent_connections, daily_connections, blocked_today, random.uniform(2.5, 4.0)))
        
        conn.commit()
        conn.close()
        
        conn.commit()
        conn.close()
        
        # Insérer des données de test
        self.seed_data()
    
    def seed_data(self):
        """Insère des données de test dans la base de données"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Vérifier si des données existent déjà
        cursor.execute("SELECT COUNT(*) FROM connection_logs")
        if cursor.fetchone()[0] > 0:
            conn.close()
            return
        
        # Insérer des utilisateurs de test
        test_users = [
            "jean.dupont@email.com",
            "marie.martin@company.fr", 
            "pierre.bernard@test.com",
            "sophie.durand@example.fr",
            "lucas.moreau@tech.com"
        ]
        
        for user in test_users:
            cursor.execute(
                "INSERT OR IGNORE INTO users (email, password_hash) VALUES (?, ?)",
                (user, "hashed_password_placeholder")
            )
        
        # Insérer des logs de connexion
        locations = ["Paris, France", "Lyon, France", "Marseille, France", "Toulouse, France", "Nice, France"]
        devices = ["Desktop", "Mobile", "Tablet", "Laptop"]
        statuses = ["success", "failed", "blocked"]
        
        for i in range(50):
            cursor.execute('''
                INSERT INTO connection_logs 
                (user_email, ip_address, location, device, status, duration, timestamp)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (
                random.choice(test_users),
                f"192.168.1.{random.randint(1, 255)}",
                random.choice(locations),
                random.choice(devices),
                random.choice(statuses),
                f"{random.randint(1, 5)}h {random.randint(1, 59)}m",
                datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            ))
        
        # Insérer des statistiques
        cursor.execute('''
            INSERT INTO network_stats 
            (active_connections, total_today, blocked_connections, bandwidth)
            VALUES (?, ?, ?, ?)
        ''', (
            random.randint(1200, 1300),
            random.randint(8000, 9000),
            random.randint(20, 30),
            random.uniform(2.0, 3.0)
        ))
        
        conn.commit()
        conn.close()
    
    def get_connection_logs(self, limit: int = 15, status_filter: str = None, user_filter: str = None) -> List[Dict[str, Any]]:
        """Récupère les logs de connexion avec filtres optionnels"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        query = "SELECT * FROM connection_logs WHERE 1=1"
        params = []
        
        if status_filter:
            query += " AND status = ?"
            params.append(status_filter)
        
        if user_filter:
            query += " AND user_email LIKE ?"
            params.append(f"%{user_filter}%")
        
        query += " ORDER BY timestamp DESC LIMIT ?"
        params.append(limit)
        
        cursor.execute(query, params)
        rows = cursor.fetchall()
        
        logs = []
        for row in rows:
            logs.append({
                "id": str(row[0]),
                "user": row[1],
                "ip": row[2],
                "location": row[3],
                "device": row[4],
                "status": row[5],
                "duration": row[6],
                "timestamp": row[7]
            })
        
        conn.close()
        return logs
    
    def get_network_stats(self) -> Dict[str, Any]:
        """Récupère les statistiques réseau actuelles"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute("SELECT * FROM network_stats ORDER BY timestamp DESC LIMIT 1")
        row = cursor.fetchone()
        
        if row:
            stats = {
                "active_connections": row[1],
                "total_today": row[2],
                "blocked_connections": row[3],
                "bandwidth": f"{row[4]:.1f} GB/s",
                "changes": {
                    "active": f"+{random.randint(10, 15)}%",
                    "total": f"+{random.randint(3, 8)}%",
                    "blocked": f"-{random.randint(5, 10)}%",
                    "bandwidth": f"+{random.randint(12, 18)}%"
                }
            }
        else:
            # Fallback si pas de données
            stats = {
                "active_connections": random.randint(1200, 1300),
                "total_today": random.randint(8000, 9000),
                "blocked_connections": random.randint(20, 30),
                "bandwidth": f"{random.uniform(2.0, 3.0):.1f} GB/s",
                "changes": {
                    "active": f"+{random.randint(10, 15)}%",
                    "total": f"+{random.randint(3, 8)}%",
                    "blocked": f"-{random.randint(5, 10)}%",
                    "bandwidth": f"+{random.randint(12, 18)}%"
                }
            }
        
        conn.close()
        return stats
    
    def add_connection_log(self, user_email: str, ip_address: str, location: str, device: str, status: str, duration: str):
        """Ajoute un nouveau log de connexion"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO connection_logs 
            (user_email, ip_address, location, device, status, duration)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (user_email, ip_address, location, device, status, duration))
        
        conn.commit()
        conn.close()

    def get_security_events(self, limit: int = 20) -> List[Dict[str, Any]]:
        """Récupère les événements de sécurité"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM security_events 
            ORDER BY timestamp DESC LIMIT ?
        ''', (limit,))
        
        rows = cursor.fetchall()
        events = []
        
        for row in rows:
            events.append({
                "id": row[0],
                "event_type": row[1],
                "source_ip": row[2],
                "target_user": row[3],
                "severity": row[4],
                "description": row[5],
                "timestamp": row[6]
            })
        
        conn.close()
        print(f"🔒 Récupération de {len(events)} événements de sécurité")
        return events
    
    def get_real_time_metrics(self) -> Dict[str, Any]:
        """Récupère les métriques temps réel"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Récupérer les dernières métriques de chaque type
        metrics = {}
        metric_names = [
            'active_connections', 'bandwidth', 'latency', 'uptime',
            'throughput', 'errors', 'cpu_usage', 'memory_usage', 'network_load'
        ]
        
        for metric_name in metric_names:
            cursor.execute('''
                SELECT metric_value FROM real_time_metrics 
                WHERE metric_name = ? 
                ORDER BY timestamp DESC LIMIT 1
            ''', (metric_name,))
            
            result = cursor.fetchone()
            if result:
                metrics[metric_name] = result[0]
            else:
                # Valeurs par défaut si pas de données
                default_values = {
                    'active_connections': 1247,
                    'bandwidth': 425.6,
                    'latency': 12.5,
                    'uptime': 99.97,
                    'throughput': 856,
                    'errors': 3,
                    'cpu_usage': 45,
                    'memory_usage': 67,
                    'network_load': 78
                }
                metrics[metric_name] = default_values.get(metric_name, 0)
        
        conn.close()
        print(f"⚡ Métriques temps réel: {metrics['active_connections']} connexions, {metrics['bandwidth']:.1f} Mbps")
        return metrics
    
    def get_users_stats(self) -> Dict[str, Any]:
        """Récupère les statistiques des utilisateurs"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Nombre total d'utilisateurs
        cursor.execute('SELECT COUNT(*) FROM users')
        total_users = cursor.fetchone()[0]
        
        # Utilisateurs actifs aujourd'hui
        cursor.execute('''
            SELECT COUNT(DISTINCT user_email) FROM connection_logs 
            WHERE timestamp > datetime('now', '-1 day') AND status = 'success'
        ''')
        active_today = cursor.fetchone()[0]
        
        # Nouvelles inscriptions cette semaine
        cursor.execute('''
            SELECT COUNT(*) FROM users 
            WHERE created_at > datetime('now', '-7 days')
        ''')
        new_this_week = cursor.fetchone()[0]
        
        conn.close()
        
        stats = {
            "total_users": total_users,
            "active_today": active_today,
            "new_this_week": new_this_week,
            "user_growth": random.uniform(5, 15)  # Pourcentage de croissance
        }
        
        print(f"👥 Stats utilisateurs: {total_users} total, {active_today} actifs aujourd'hui")
        return stats
