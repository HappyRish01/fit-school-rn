// API Configuration
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'https://dae6ed37d90f.ngrok-free.app/api' 
    : 'https://your-production-api.com/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};

export const ENDPOINTS = {
  // Students
  STUDENTS: '/students',
  STUDENTS_BY_ID: (id: number) => `/students/${id}`,
  STUDENTS_BY_CLASS: (classId: number) => `/students/class/${classId}`,
  STUDENTS_BULK: '/students/bulk',
  STUDENTS_COUNT: '/students/count',
  
  // Classes
  CLASSES: '/classes',
  CLASSES_BY_ID: (id: number) => `/classes/${id}`,
  CLASSES_COUNT: '/classes/count',
  
  // Sync
  SYNC_CHANGES: '/sync/changes',
  SYNC_PUSH: '/sync/push',
  SYNC_FULL: '/sync/full',
  SYNC_STATUS: '/sync/status',
  
  // Health
  HEALTH: '/health',
};
