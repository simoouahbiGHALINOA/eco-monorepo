export interface HealthStatus {
  status: 'up' | 'down' | 'degraded';
  timestamp: number;
  details: Record<string, any>;
}

export interface Logger {
  info(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
}

export class MonitoringService {
  constructor(private logger: Logger) {}

  async checkHealth(): Promise<HealthStatus> {
    return {
      status: 'up',
      timestamp: Date.now(),
      details: { uptime: process.uptime() },
    };
  }

  logInfo(msg: string, meta?: any) {
    this.logger.info(msg, meta);
  }

  logError(msg: string, meta?: any) {
    this.logger.error(msg, meta);
  }
}