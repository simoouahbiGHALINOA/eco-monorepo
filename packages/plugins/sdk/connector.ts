export interface ConnectorAuth {
  type: 'apiKey' | 'oauth2' | 'basic' | 'none';
  credentials: Record<string, any>;
}

export interface ResourceMapping {
  resourceType: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  params?: Record<string, string>;
  headers?: Record<string, string>;
}

export interface ConnectorResponse<T = any> {
  data: T;
  status: number;
  headers: Record<string, string>;
  timestamp: string;
  requestId?: string;
}

import { IPlugin } from './index';

export interface IConnector extends IPlugin {
  authenticate(): Promise<boolean>;
  fetchResource(resourceId: string, mapping?: ResourceMapping): Promise<ConnectorResponse>;
  pushResource(resourceId: string, data: any, mapping?: ResourceMapping): Promise<ConnectorResponse>;
}

export abstract class ConnectorBase implements IConnector {
  abstract name: string;
  abstract version: string;
  abstract description: string;
  abstract author: string;

  async initialize(context: any): Promise<void> {
    console.log(`Initializing connector ${this.name}...`);
  }

  async execute(action: string, data: any): Promise<any> {
    throw new Error(`Action ${action} not implemented in connector ${this.name}`);
  }

  async shutdown(): Promise<void> {
    console.log(`Shutting down connector ${this.name}...`);
  }

  abstract authenticate(): Promise<boolean>;
  abstract fetchResource(resourceId: string, mapping?: ResourceMapping): Promise<ConnectorResponse>;
  abstract pushResource(resourceId: string, data: any, mapping?: ResourceMapping): Promise<ConnectorResponse>;
}
