export interface AnalyticsEvent {
  eventName: string;
  userId?: string;
  properties: Record<string, any>;
  timestamp: number;
}

export interface AnalyticsProvider {
  track(event: AnalyticsEvent): Promise<void>;
  identify(userId: string, traits: any): Promise<void>;
}

export class AnalyticsService {
  constructor(private provider: AnalyticsProvider) {}

  async trackEvent(name: string, properties: any, userId?: string) {
    return this.provider.track({
      eventName: name,
      userId,
      properties,
      timestamp: Date.now(),
    });
  }
}