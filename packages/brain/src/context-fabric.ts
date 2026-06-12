import { ContextFrame } from './types.js';
// @ts-ignore
import { cloudAL, DatabaseType } from '../../storage/src/index.ts';

export class ContextFabric {
  private readonly contextNamespace = 'context_frames';

  async createFrame(tenantId: string, userId?: string, correlationId?: string): Promise<ContextFrame> {
    const frame: ContextFrame = {
      correlationId: correlationId || crypto.randomUUID(),
      tenantId,
      userId,
      sessionState: {},
      history: [],
      metadata: {
        createdAt: Date.now(),
      },
    };

    await this.persistFrame(frame);
    return frame;
  }

  async getFrame(correlationId: string): Promise<ContextFrame | null> {
    const res = await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `SELECT data FROM ${this.contextNamespace} WHERE correlationId = ?`,
      params: [correlationId],
    });

    if (!res.data || res.data.length === 0) return null;
    return JSON.parse(res.data[0].data);
  }

  async updateFrame(frame: ContextFrame): Promise<void> {
    await this.persistFrame(frame);
  }

  private async persistFrame(frame: ContextFrame): Promise<void> {
    await cloudAL.database.execute({
      type: DatabaseType.NOSQL,
      query: `UPSERT INTO ${this.contextNamespace} (correlationId, data) VALUES (?, ?)`,
      params: [frame.correlationId, JSON.stringify(frame)],
    });
  }

  async appendHistory(correlationId: string, role: 'user' | 'assistant' | 'system', content: string): Promise<void> {
    const frame = await this.getFrame(correlationId);
    if (!frame) throw new Error(`Context frame ${correlationId} not found`);

    frame.history.push({
      role,
      content,
      timestamp: Date.now(),
    });

    await this.updateFrame(frame);
  }
}

export const contextFabric = new ContextFabric();
