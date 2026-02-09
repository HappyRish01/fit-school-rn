import { apiService } from './api.service';

class SyncService {
  private isSyncing = false;

  /**
   * Check backend connection and sync data
   */
  async fullSync(): Promise<{ success: boolean; message: string }> {
    if (this.isSyncing) {
      return { success: false, message: 'Sync already in progress' };
    }

    this.isSyncing = true;

    try {
      const isOnline = await apiService.isOnline();
      if (!isOnline) {
        return { success: false, message: 'Backend not reachable' };
      }

      return {
        success: true,
        message: 'Connected to backend successfully',
      };
    } catch (error: any) {
      console.error('Sync error:', error);
      return { success: false, message: error.message };
    } finally {
      this.isSyncing = false;
    }
  }

  async checkBackendHealth(): Promise<boolean> {
    return await apiService.isOnline();
  }
}

export const syncService = new SyncService();
