import { EventEmitter } from 'events';
import { multiUserResourceManager } from './multiUserResourceManager';

interface SystemMetrics {
  timestamp: Date;
  totalUsers: number;
  totalActiveRequests: number;
  queueLength: number;
  isOverloaded: boolean;
  circuitBreakerCount: number;
  averageResponseTime: number;
  errorRate: number;
  throughput: number;
}

interface AlertConfig {
  maxUsers: number;
  maxActiveRequests: number;
  maxQueueLength: number;
  maxResponseTime: number;
  maxErrorRate: number;
  minThroughput: number;
}

interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  message: string;
  timestamp: Date;
  metrics: SystemMetrics;
  resolved: boolean;
}

class SystemMonitor extends EventEmitter {
  private metrics: SystemMetrics[] = [];
  private alerts: Alert[] = [];
  private alertConfig: AlertConfig;
  private isMonitoring = false;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private responseTimeHistory: number[] = [];
  private errorCount = 0;
  private totalRequests = 0;

  constructor() {
    super();
    this.alertConfig = {
      maxUsers: 800,
      maxActiveRequests: 80,
      maxQueueLength: 50,
      maxResponseTime: 10000, // 10 seconds
      maxErrorRate: 0.1, // 10%
      minThroughput: 10 // requests per minute
    };
    
    this.startMonitoring();
  }

  // Start monitoring system
  private startMonitoring(): void {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.monitoringInterval = setInterval(() => {
      this.collectMetrics();
      this.checkAlerts();
    }, 5000); // Collect metrics every 5 seconds
    
    console.log('System monitoring started');
  }

  // Stop monitoring system
  public stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
    console.log('System monitoring stopped');
  }

  // Collect system metrics
  private collectMetrics(): void {
    const stats = multiUserResourceManager.getSystemStats();
    const now = new Date();
    
    const metrics: SystemMetrics = {
      timestamp: now,
      totalUsers: stats.totalUsers,
      totalActiveRequests: stats.totalActiveRequests,
      queueLength: stats.queueLength,
      isOverloaded: stats.isOverloaded,
      circuitBreakerCount: stats.circuitBreakerCount,
      averageResponseTime: this.calculateAverageResponseTime(),
      errorRate: this.calculateErrorRate(),
      throughput: this.calculateThroughput()
    };
    
    this.metrics.push(metrics);
    
    // Keep only last 100 metrics to prevent memory issues
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }
    
    this.emit('metricsCollected', metrics);
  }

  // Check for alerts
  private checkAlerts(): void {
    const latestMetrics = this.metrics[this.metrics.length - 1];
    if (!latestMetrics) return;

    // Check user count
    if (latestMetrics.totalUsers > this.alertConfig.maxUsers) {
      this.createAlert('critical', `High user count: ${latestMetrics.totalUsers}`, latestMetrics);
    }

    // Check active requests
    if (latestMetrics.totalActiveRequests > this.alertConfig.maxActiveRequests) {
      this.createAlert('critical', `High active requests: ${latestMetrics.totalActiveRequests}`, latestMetrics);
    }

    // Check queue length
    if (latestMetrics.queueLength > this.alertConfig.maxQueueLength) {
      this.createAlert('warning', `Long queue: ${latestMetrics.queueLength} requests`, latestMetrics);
    }

    // Check response time
    if (latestMetrics.averageResponseTime > this.alertConfig.maxResponseTime) {
      this.createAlert('warning', `Slow response time: ${latestMetrics.averageResponseTime}ms`, latestMetrics);
    }

    // Check error rate
    if (latestMetrics.errorRate > this.alertConfig.maxErrorRate) {
      this.createAlert('critical', `High error rate: ${(latestMetrics.errorRate * 100).toFixed(1)}%`, latestMetrics);
    }

    // Check throughput
    if (latestMetrics.throughput < this.alertConfig.minThroughput) {
      this.createAlert('warning', `Low throughput: ${latestMetrics.throughput} requests/min`, latestMetrics);
    }

    // Check overload status
    if (latestMetrics.isOverloaded) {
      this.createAlert('critical', 'System overloaded', latestMetrics);
    }

    // Check circuit breaker
    if (latestMetrics.circuitBreakerCount > 5) {
      this.createAlert('critical', `Circuit breaker activated: ${latestMetrics.circuitBreakerCount}`, latestMetrics);
    }
  }

  // Create alert
  private createAlert(type: 'warning' | 'critical' | 'info', message: string, metrics: SystemMetrics): void {
    // Check if similar alert already exists and is not resolved
    const existingAlert = this.alerts.find(alert => 
      alert.message === message && 
      !alert.resolved && 
      (Date.now() - alert.timestamp.getTime()) < 300000 // 5 minutes
    );
    
    if (existingAlert) return; // Don't create duplicate alerts
    
    const alert: Alert = {
      id: this.generateAlertId(),
      type,
      message,
      timestamp: new Date(),
      metrics,
      resolved: false
    };
    
    this.alerts.push(alert);
    this.emit('alertCreated', alert);
    
    // Log alert
    console.log(`[${type.toUpperCase()}] ${message}`, {
      timestamp: alert.timestamp,
      metrics: {
        users: metrics.totalUsers,
        activeRequests: metrics.totalActiveRequests,
        queueLength: metrics.queueLength,
        responseTime: metrics.averageResponseTime,
        errorRate: metrics.errorRate,
        throughput: metrics.throughput
      }
    });
  }

  // Record request completion
  public recordRequest(responseTime: number, success: boolean): void {
    this.responseTimeHistory.push(responseTime);
    this.totalRequests++;
    
    if (!success) {
      this.errorCount++;
    }
    
    // Keep only last 1000 response times
    if (this.responseTimeHistory.length > 1000) {
      this.responseTimeHistory = this.responseTimeHistory.slice(-1000);
    }
  }

  // Calculate average response time
  private calculateAverageResponseTime(): number {
    if (this.responseTimeHistory.length === 0) return 0;
    
    const sum = this.responseTimeHistory.reduce((acc, time) => acc + time, 0);
    return sum / this.responseTimeHistory.length;
  }

  // Calculate error rate
  private calculateErrorRate(): number {
    if (this.totalRequests === 0) return 0;
    return this.errorCount / this.totalRequests;
  }

  // Calculate throughput (requests per minute)
  private calculateThroughput(): number {
    const now = Date.now();
    const oneMinuteAgo = now - 60000; // 1 minute ago
    
    // Count requests in the last minute (simplified)
    const recentMetrics = this.metrics.filter(m => 
      m.timestamp.getTime() > oneMinuteAgo
    );
    
    return recentMetrics.length;
  }

  // Generate alert ID
  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get current system status
  public getSystemStatus(): {
    status: 'healthy' | 'warning' | 'critical';
    metrics: SystemMetrics | null;
    activeAlerts: Alert[];
    uptime: number;
  } {
    const latestMetrics = this.metrics[this.metrics.length - 1];
    const activeAlerts = this.alerts.filter(alert => !alert.resolved);
    
    let status: 'healthy' | 'warning' | 'critical' = 'healthy';
    
    if (activeAlerts.some(alert => alert.type === 'critical')) {
      status = 'critical';
    } else if (activeAlerts.some(alert => alert.type === 'warning')) {
      status = 'warning';
    }
    
    return {
      status,
      metrics: latestMetrics || null,
      activeAlerts,
      uptime: process.uptime()
    };
  }

  // Get system metrics history
  public getMetricsHistory(limit: number = 50): SystemMetrics[] {
    return this.metrics.slice(-limit);
  }

  // Get alerts history
  public getAlertsHistory(limit: number = 50): Alert[] {
    return this.alerts.slice(-limit);
  }

  // Resolve alert
  public resolveAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.resolved = true;
      this.emit('alertResolved', alert);
      return true;
    }
    return false;
  }

  // Update alert configuration
  public updateAlertConfig(newConfig: Partial<AlertConfig>): void {
    this.alertConfig = { ...this.alertConfig, ...newConfig };
    this.emit('alertConfigUpdated', this.alertConfig);
  }

  // Get system recommendations
  public getSystemRecommendations(): string[] {
    const recommendations: string[] = [];
    const latestMetrics = this.metrics[this.metrics.length - 1];
    
    if (!latestMetrics) return recommendations;
    
    // High user count
    if (latestMetrics.totalUsers > this.alertConfig.maxUsers * 0.8) {
      recommendations.push('Consider scaling up server resources or implementing user limits');
    }
    
    // High queue length
    if (latestMetrics.queueLength > this.alertConfig.maxQueueLength * 0.8) {
      recommendations.push('Consider increasing processing capacity or optimizing request handling');
    }
    
    // Slow response times
    if (latestMetrics.averageResponseTime > this.alertConfig.maxResponseTime * 0.8) {
      recommendations.push('Consider optimizing database queries or implementing caching');
    }
    
    // High error rate
    if (latestMetrics.errorRate > this.alertConfig.maxErrorRate * 0.8) {
      recommendations.push('Investigate error sources and improve error handling');
    }
    
    // Low throughput
    if (latestMetrics.throughput < this.alertConfig.minThroughput * 1.2) {
      recommendations.push('Consider optimizing request processing or increasing concurrency');
    }
    
    return recommendations;
  }

  // Export metrics for external monitoring
  public exportMetrics(): any {
    const latestMetrics = this.metrics[this.metrics.length - 1];
    const activeAlerts = this.alerts.filter(alert => !alert.resolved);
    
    return {
      timestamp: new Date(),
      system: {
        status: this.getSystemStatus().status,
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage()
      },
      metrics: latestMetrics,
      alerts: {
        active: activeAlerts.length,
        critical: activeAlerts.filter(a => a.type === 'critical').length,
        warning: activeAlerts.filter(a => a.type === 'warning').length
      },
      recommendations: this.getSystemRecommendations()
    };
  }
}

// Export singleton instance
export const systemMonitor = new SystemMonitor();
export default SystemMonitor;













