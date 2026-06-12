import { ConnectorBase, ConnectorResponse, ResourceMapping } from '@eco/plugins-sdk';
import { PluginContext } from '@eco/plugins-sdk';

export class SlackConnector extends ConnectorBase {
  name = 'slack-connector';
  version = '1.0.0';
  description = 'Golden Connector for Slack API integration';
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
      this.token = await this.context.system.getSecret('SLACK_BOT_TOKEN');
      if (!this.token) {
        this.context.system.log('Slack Bot Token not found in secrets', 'error');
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

    const endpoint = mapping?.endpoint || `conversations.history`;
    const url = `https://slack.com/api/${endpoint}`;
    
    const params = new URLSearchParams({
      ...mapping?.params,
      channel: resourceId,
    });

    const response = await fetch(`${url}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.status} ${response.statusText}`);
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

    const endpoint = mapping?.endpoint || `chat.postMessage`;
    const url = `https://slack.com/api/${endpoint}`;

    const body = {
      ...data,
      channel: resourceId,
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.status} ${response.statusText}`);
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
