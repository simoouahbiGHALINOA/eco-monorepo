export interface SDKConfig {
  apiKey: string;
  endpoint: string;
}

export class EcoSDK {
  constructor(private config: SDKConfig) {}

  async connect(): Promise<boolean> {
    console.log(`Connecting to ${this.config.endpoint}...`);
    return true;
  }
}
