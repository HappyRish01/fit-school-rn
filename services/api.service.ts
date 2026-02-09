import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, ENDPOINTS } from './api.config';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  count?: number;
}

class ApiService {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Request failed');
      }

      return await response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      
      throw error;
    }
  }

  // Health Check
  async healthCheck() {
    return this.request(ENDPOINTS.HEALTH);
  }

  // Students
  async getStudents(classId?: number) {
    const query = classId ? `?classId=${classId}` : '';
    return this.request(`${ENDPOINTS.STUDENTS}${query}`);
  }

  async getStudentById(id: number) {
    return this.request(ENDPOINTS.STUDENTS_BY_ID(id));
  }

  async getStudentsByClass(classId: number) {
    return this.request(ENDPOINTS.STUDENTS_BY_CLASS(classId));
  }

  async createStudent(data: any) {
    return this.request(ENDPOINTS.STUDENTS, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStudent(id: number, data: any) {
    return this.request(ENDPOINTS.STUDENTS_BY_ID(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStudent(id: number) {
    return this.request(ENDPOINTS.STUDENTS_BY_ID(id), {
      method: 'DELETE',
    });
  }

  async bulkCreateStudents(students: any[]) {
    return this.request(ENDPOINTS.STUDENTS_BULK, {
      method: 'POST',
      body: JSON.stringify(students),
    });
  }

  // Classes
  async getClasses() {
    return this.request(ENDPOINTS.CLASSES);
  }

  async getClassById(id: number) {
    return this.request(ENDPOINTS.CLASSES_BY_ID(id));
  }

  async createClass(data: any) {
    return this.request(ENDPOINTS.CLASSES, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateClass(id: number, data: any) {
    return this.request(ENDPOINTS.CLASSES_BY_ID(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteClass(id: number) {
    return this.request(ENDPOINTS.CLASSES_BY_ID(id), {
      method: 'DELETE',
    });
  }

  // Sync
  async getChangesSince(timestamp?: string) {
    const query = timestamp ? `?since=${timestamp}` : '';
    return this.request(`${ENDPOINTS.SYNC_CHANGES}${query}`);
  }

  async pushChanges(data: any, userId?: string) {
    return this.request(ENDPOINTS.SYNC_PUSH, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: userId ? { 'x-user-id': userId } : {},
    });
  }

  async fullSync() {
    return this.request(ENDPOINTS.SYNC_FULL);
  }

  async getSyncStatus(userId: string) {
    return this.request(ENDPOINTS.SYNC_STATUS, {
      headers: { 'x-user-id': userId },
    });
  }

  // Check if backend is reachable
  async isOnline(): Promise<boolean> {
    try {
      await this.healthCheck();
      return true;
    } catch {
      return false;
    }
  }
}

export const apiService = new ApiService();
