export type NotificationChannel = 'email' | 'sms' | 'push';

export interface NotificationPayload {
  to: string;
  subject?: string;
  body: string;
  data?: any;
}

export interface NotificationProvider {
  send(channel: NotificationChannel, payload: NotificationPayload): Promise<void>;
}

export class NotificationService {
  constructor(private providers: Record<NotificationChannel, NotificationProvider>) {}

  async notify(channel: NotificationChannel, payload: NotificationPayload) {
    const provider = this.providers[channel];
    if (!provider) throw new Error(`No provider for channel ${channel}`);
    return provider.send(channel, payload);
  }

  async broadcast(payload: NotificationPayload, channels: NotificationChannel[]) {
    return Promise.all(channels.map(ch => this.notify(ch, payload)));
  }
}