const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('codenet_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('codenet_token', token);
    } else {
      localStorage.removeItem('codenet_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_URL}${endpoint}`;
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMsg = data?.message || data?.error || `Error ${response.status}: ${response.statusText}`;
        const err = new Error(Array.isArray(errorMsg) ? errorMsg.join(', ') : errorMsg) as any;
        err.status = response.status;
        err.data = data;
        throw err;
      }

      return data as T;
    } catch (err: any) {
      console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, err);
      throw err;
    }
  }

  // --- AUTENTICACIÓN ---
  getCaptcha() {
    return this.request<{ captchaId: string; question: string; visualText: string }>('/auth/captcha');
  }

  login(dto: { username: string; password: string; captchaId: string; captchaAnswer: string }) {
    return this.request<{
      message: string;
      accessToken: string;
      user: {
        id: number;
        nombre: string;
        apellidoPaterno: string;
        apellidoMaterno?: string;
        username: string;
        correo?: string;
        role: string;
      };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  register(dto: any) {
    return this.request<{ message: string; user: any; passwordStrength: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  logout() {
    return this.request<{ message: string }>('/auth/logout', { method: 'POST' });
  }

  checkPasswordStrength(password: string) {
    return this.request<{ strength: 'DEBIL' | 'INTERMEDIO' | 'FUERTE'; score: number; feedback: string[] }>(
      '/auth/check-password-strength',
      {
        method: 'POST',
        body: JSON.stringify({ password }),
      },
    );
  }

  forgotPassword(identifier: string) {
    return this.request<{ message: string; code: string; username: string; expiresInMinutes: number }>(
      '/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ identifier }),
      },
    );
  }

  resetPassword(dto: { identifier: string; code: string; newPassword: string }) {
    return this.request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  getProfile() {
    return this.request<any>('/auth/profile');
  }

  // --- ÓRDENES DE TRABAJO (MOA) ---
  getWorkOrders(params?: {
    search?: string;
    estadoOt?: string;
    tecnicoId?: number;
    includeDeleted?: boolean;
    page?: number;
    limit?: number;
  }) {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.estadoOt) query.append('estadoOt', params.estadoOt);
    if (params?.tecnicoId) query.append('tecnicoId', params.tecnicoId.toString());
    if (params?.includeDeleted !== undefined) query.append('includeDeleted', params.includeDeleted.toString());
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());

    return this.request<{ data: any[]; total: number; page: number; limit: number }>(
      `/work-orders?${query.toString()}`,
    );
  }

  getWorkOrder(id: number) {
    return this.request<any>(`/work-orders/${id}`);
  }

  createWorkOrder(dto: any) {
    return this.request<any>('/work-orders', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  updateWorkOrder(id: number, dto: any) {
    return this.request<any>(`/work-orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  deleteWorkOrder(id: number) {
    return this.request<{ message: string; id: number }>(`/work-orders/${id}`, {
      method: 'DELETE',
    });
  }

  restoreWorkOrder(id: number) {
    return this.request<{ message: string; order: any }>(`/work-orders/${id}/restore`, {
      method: 'PATCH',
    });
  }

  updateOrderStatus(id: number, status: string) {
    return this.request<any>(`/work-orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // --- MATERIALES ---
  getMaterialsSummary(year?: number, month?: number) {
    const q = new URLSearchParams();
    if (year) q.append('year', year.toString());
    if (month) q.append('month', month.toString());
    return this.request<any>(`/materials/summary?${q.toString()}`);
  }

  getWorkOrderMaterials(orderId: number) {
    return this.request<any>(`/materials/work-order/${orderId}`);
  }

  updateWorkOrderMaterials(orderId: number, dto: any) {
    return this.request<any>(`/materials/work-order/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  // --- INVENTARIO ALMACÉN OYM ---
  getDevices(tipoEquipo?: string, estado?: string, tecnicoId?: number) {
    const q = new URLSearchParams();
    if (tipoEquipo) q.append('tipoEquipo', tipoEquipo);
    if (estado) q.append('estado', estado);
    if (tecnicoId) q.append('tecnicoId', tecnicoId.toString());
    return this.request<any[]>(`/devices?${q.toString()}`);
  }

  createDevice(dto: any) {
    return this.request<any>('/devices', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  installDevice(dto: any) {
    return this.request<any>('/devices/install', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  deleteDevice(id: number) {
    return this.request<any>(`/devices/${id}`, { method: 'DELETE' });
  }

  // --- AGENTE IA DE PDF ---
  extractPdf(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.request<any>('/ai-agent/extract-pdf', {
      method: 'POST',
      body: formData,
    });
  }

  extractText(text: string) {
    return this.request<any>('/ai-agent/extract-text', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }

  getSampleOrders() {
    return this.request<any[]>('/ai-agent/sample-orders');
  }

  // --- REPORTES Y ESTADÍSTICAS ---
  getMonthlyReport(year?: number, month?: number, tecnicoId?: number) {
    const q = new URLSearchParams();
    if (year) q.append('year', year.toString());
    if (month) q.append('month', month.toString());
    if (tecnicoId) q.append('tecnicoId', tecnicoId.toString());
    return this.request<any>(`/reports/monthly?${q.toString()}`);
  }

  getStatistics() {
    return this.request<any>('/reports/statistics');
  }

  // --- AUDITORÍA Y LOGS ---
  getAccessLogs(params?: { evento?: string; userId?: number; page?: number; limit?: number }) {
    const q = new URLSearchParams();
    if (params?.evento) q.append('evento', params.evento);
    if (params?.userId) q.append('userId', params.userId.toString());
    if (params?.page) q.append('page', params.page.toString());
    if (params?.limit) q.append('limit', params.limit.toString());
    return this.request<{ data: any[]; total: number }>(`/access-logs?${q.toString()}`);
  }

  // --- USUARIOS ---
  getUsers() {
    return this.request<any[]>('/users');
  }

  getTechnicians() {
    return this.request<any[]>('/users/technicians');
  }

  toggleUserActive(id: number) {
    return this.request<any>(`/users/${id}/toggle-active`, { method: 'PATCH' });
  }

  unlockUser(id: number) {
    return this.request<any>(`/users/${id}/unlock`, { method: 'PATCH' });
  }

  // --- TELEGRAM ---
  sendTelegramNotification(dto: {
    githubUrl: string;
    demoUrl: string;
    nombreEstudiante?: string;
    materia?: string;
    comentarios?: string;
    botToken?: string;
    chatId?: string;
  }) {
    return this.request<any>('/telegram/send-notification', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }
}

export const api = new ApiService();
