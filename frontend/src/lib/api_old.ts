const API_BASE_URL = 'http://localhost:8000';

export interface User {
  email: string;
  id?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

export interface ConnectionLog {
  id: number;
  user_email: string;
  ip_address: string;
  location: string;
  device: string;
  status: 'success' | 'failed' | 'blocked';
  duration: string;
  timestamp: string;
}

export interface NetworkStats {
  total_connections: number;
  successful_connections: number;
  failed_connections: number;
  blocked_connections: number;
}

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('auth_token');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.detail || error.message || 'Request failed');
    }

    return response.json();
  }

  async login(credentials: LoginCredentials): Promise<{ access_token: string; user: User }> {
    const response = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    this.token = response.access_token;
    if (this.token) {
      localStorage.setItem('auth_token', this.token);
    }
    
    return response;
  }

  async register(credentials: RegisterCredentials): Promise<{ message: string }> {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getCurrentUser(): Promise<User> {
    return this.request('/api/auth/me');
  }

  async getStats(): Promise<NetworkStats> {
    return this.request('/api/stats');
  }

  async getConnections(params?: {
    limit?: number;
    status?: string;
    user?: string;
  }): Promise<ConnectionLog[]> {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.user) searchParams.append('user', params.user);

    const query = searchParams.toString();
    const endpoint = query ? `/api/connections?${query}` : '/api/connections';
    
    return this.request(endpoint);
  }

  async addConnection(data: {
    user_email: string;
    ip_address: string;
    location: string;
    device: string;
    status: string;
    duration: string;
  }): Promise<{ message: string }> {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    return this.request('/api/connections', {
      method: 'POST',
      body: formData,
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });
  }

  logout() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getWebSocketUrl(): string {
    return `ws://localhost:8000/ws`;
  }
}

export const apiService = new ApiService();
