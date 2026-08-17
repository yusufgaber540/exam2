export class StorageService {
  static STORAGE_KEY = 'nutriplan_food_log';

  static getLogs() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (err) {
      console.error('Error reading logs from LocalStorage:', err);
      return [];
    }
  }

  static addLogItem(item) {
    const logs = this.getLogs();
    const newItem = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...item
    };
    logs.push(newItem);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(logs));
    return newItem;
  }

  static clearLogs() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}