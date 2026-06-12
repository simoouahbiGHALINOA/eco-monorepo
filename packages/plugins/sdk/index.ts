export interface IPlugin {
  name: string;
  version: string;
  description: string;
  author: string;
  initialize(context: PluginContext): Promise<void>;
  execute(action: string, data: any): Promise<any>;
  shutdown(): Promise<void>;
}

export * from './connector';

export interface PluginContext {
  system: {
    log(message: string, level: 'info' | 'warn' | 'error'): void;
    getState(key: string): any;
    setState(key: string, value: any): void;
    getSecret(secretKey: string): Promise<string>;
  };
  capabilities: string[];
}

export abstract class PluginBase implements IPlugin {
  abstract name: string;
  abstract version: string;
  abstract description: string;
  abstract author: string;

  async initialize(context: PluginContext): Promise<void> {
    this.log(`Initializing plugin ${this.name}...`);
  }

  async execute(action: string, data: any): Promise<any> {
    throw new Error(`Action ${action} not implemented in plugin ${this.name}`);
  }

  async shutdown(): Promise<void> {
    this.log(`Shutting down plugin ${this.name}...`);
  }

  protected log(message: string, level: 'info' | 'warn' | 'error' = 'info'): void {
    console.log(`[${this.name}] [${level.toUpperCase()}] ${message}`);
  }
}
