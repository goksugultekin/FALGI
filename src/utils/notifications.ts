// Notification system for fortune app
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  duration?: number;
  timestamp: number;
}

class NotificationManager {
  private notifications: Notification[] = [];
  private listeners: ((notifications: Notification[]) => void)[] = [];

  // Add a new notification
  add(notification: Omit<Notification, 'id' | 'timestamp'>) {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };

    this.notifications.unshift(newNotification);
    this.notifyListeners();

    // Auto remove after duration (default 5 seconds)
    const duration = notification.duration || 5000;
    setTimeout(() => {
      this.remove(newNotification.id);
    }, duration);

    return newNotification.id;
  }

  // Remove a notification
  remove(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.notifyListeners();
  }

  // Get all notifications
  getAll() {
    return [...this.notifications];
  }

  // Clear all notifications
  clear() {
    this.notifications = [];
    this.notifyListeners();
  }

  // Subscribe to notification changes
  subscribe(listener: (notifications: Notification[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }

  // Convenience methods
  info(title: string, message: string, duration?: number) {
    return this.add({ type: 'info', title, message, duration });
  }

  success(title: string, message: string, duration?: number) {
    return this.add({ type: 'success', title, message, duration });
  }

  warning(title: string, message: string, duration?: number) {
    return this.add({ type: 'warning', title, message, duration });
  }

  error(title: string, message: string, duration?: number) {
    return this.add({ type: 'error', title, message, duration });
  }
}

export const notificationManager = new NotificationManager();















