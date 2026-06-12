import { NormalizedResource, NormalizationSchema, TransformationResult } from './types.js';

export { NormalizedResource, NormalizationSchema, TransformationResult };

export class DataNormalizer {
  /**
   * Normalizes raw data from a connector into a unified AI-readable format
   * based on the provided schema.
   */
  public normalize(data: any, schema: NormalizationSchema): NormalizedResource {
    const { mappings } = schema;

    const resolveValue = (mapping: any, data: any) => {
      if (typeof mapping === 'function') {
        return mapping(data);
      }
      if (typeof mapping === 'string' && data && typeof data === 'object') {
        return this.getValueByPath(data, mapping);
      }
      return mapping;
    };

    const id = resolveValue(mappings.id, data);
    const source = resolveValue(mappings.source, data);
    const type = resolveValue(mappings.type, data);
    const content = resolveValue(mappings.content, data);

    const metadata: Record<string, any> = {};
    if (mappings.metadata) {
      for (const [key, mapping] of Object.entries(mappings.metadata)) {
        metadata[key] = resolveValue(mapping, data);
      }
    }

    let timestamp = Date.now();
    if (schema.timestampField) {
      const tsValue = resolveValue(schema.timestampField, data);
      if (tsValue) {
        timestamp = typeof tsValue === 'number' ? tsValue : new Date(tsValue).getTime();
      }
    }

    return {
      id: String(id),
      source: String(source),
      type: String(type),
      content,
      metadata,
      timestamp,
    };
  }

  /**
   * Wraps the normalization process in a result object for better error handling.
   */
  public transform(data: any, schema: NormalizationSchema): TransformationResult {
    try {
      const resource = this.normalize(data, schema);
      return {
        success: true,
        resource,
        rawInput: data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Unknown normalization error',
        rawInput: data,
      };
    }
  }

  private getValueByPath(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }
}

// --- Golden Connector Schemas ---

export const GitHubIssueSchema: NormalizationSchema = {
  name: 'github-issue',
  mappings: {
    id: 'id',
    source: 'github',
    type: 'issue',
    content: 'body',
    metadata: {
      title: 'title',
      state: 'state',
      user: 'user.login',
      labels: (data: any) => data.labels?.map((l: any) => l.name).join(', '),
    },
  },
  timestampField: 'created_at',
};

export const SlackMessageSchema: NormalizationSchema = {
  name: 'slack-message',
  mappings: {
    id: 'ts',
    source: 'slack',
    type: 'message',
    content: 'text',
    metadata: {
      channel: 'channel',
      user: 'user',
      thread_ts: 'thread_ts',
    },
  },
  timestampField: (data: any) => {
    // Slack ts is a string representation of a unix timestamp
    const ts = parseFloat(data.ts);
    return ts * 1000;
  },
};
