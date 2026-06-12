import { ConnectorBase, ConnectorResponse, ResourceMapping } from '@eco/plugins-sdk';
import { PluginContext } from '@eco/plugins-sdk';

export class GitHubConnector extends ConnectorBase {
  name = 'github-connector';
  version = '1.0.0';
  description = 'Golden Connector for GitHub API integration';
  author = 'ECO Core';

  private context?: PluginContext;
  private token?: string;

  async initialize(context: PluginContext): Promise<void> {
    this.context = context;
    await super.initialize(context);
  }

  async authenticate(): Promise<boolean> {
    if (!this.context) {
      throw new Error('Connector not initialized. Call initialize() first.');
    }

    try {
      this.token = await this.context.system.getSecret('GITHUB_PAT');
      if (!this.token) {
        this.context.system.log('GitHub PAT not found in secrets', 'error');
        return false;
      }
      return true;
    } catch (error) {
      this.context.system.log(`Authentication failed: ${error}`, 'error');
      return false;
    }
  }

  async fetchResource(resourceId: string, mapping?: ResourceMapping): Promise<ConnectorResponse> {
    if (!this.token) await this.authenticate();
    if (!this.token) throw new Error('Not authenticated');

    const endpoint = mapping?.endpoint || `repos/${resourceId}`;
    const url = `https://api.github.com/${endpoint}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `token ${this.token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'ECO-Brain-Connector'
      }
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return {
      data,
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      timestamp: new Date().toISOString()
    };
  }

  async pushResource(resourceId: string, data: any, mapping?: ResourceMapping): Promise<ConnectorResponse> {
    if (!this.token) await this.authenticate();
    if (!this.token) throw new Error('Not authenticated');

    const endpoint = mapping?.endpoint || `repos/${resourceId}/issues`;
    const url = `https://api.github.com/${endpoint}`;

    const response = await fetch(url, {
      method: mapping?.method || 'POST',
      headers: {
        'Authorization': `token ${this.token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
        'User-Agent': 'ECO-Brain-Connector'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    return {
      data: result,
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      timestamp: new Date().toISOString()
    };
  }
}
