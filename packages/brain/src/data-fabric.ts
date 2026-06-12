import { eventOS } from './event-os-bus.js';
import { Buffer } from 'buffer';
// @ts-ignore
import { cloudAL } from '../../storage/src/index.ts';
import { serviceMesh } from './service-mesh.js';
import { globalSystemCore } from './system-core.js';
import { Event, EventType } from './types.js';

/**
 * Real-Time Data Fabric
 * Provides high-performance streaming, global state synchronization, 
 * and notification propagation across the ECO ecosystem.
 */

export interface StreamSubscription {
  id: string;
  topic: string;
  protocol: 'WS' | 'SSE' | 'PUSH' | 'INTERNAL';
  callback: (data: any) => Promise<void> | void;
}

export interface StateDelta {
  path: string;
  op: 'set' | 'delete' | 'merge';
  value: any;
  timestamp: number;
  version: number;
}

export interface GlobalStateSnapshot {
  version: number;
  timestamp: number;
  state: Record<string, any>;
}

/**
 * 1. Streaming Core
 * Extends EventOS to support 'Live Streams' with minimal latency.
 */
export class StreamingCore {
  private subscriptions: Map<string, Set<StreamSubscription>> = new Map();

  async createLiveStream(topic: string) {
    // Ensure the underlying EventOS stream exists for persistence/replay
    await eventOS.ensureStream(`live.${topic}`, [`live.${topic}.*`]);
    console.log(`[StreamingCore] Live stream created: ${topic}`);
  }

  async push(topic: string, payload: any, metadata: any = {}) {
    // 1. Persist via EventOS for reliability and event sourcing
    await eventOS.publish(topic, payload, metadata);

    // 2. Immediate push to active subscribers for minimal latency
    const subs = this.subscriptions.get(topic);
    if (subs) {
      const promises = Array.from(subs).map(sub => 
        Promise.resolve(sub.callback(payload)).catch(err => 
          console.error(`[StreamingCore] Push failed for sub ${sub.id}:`, err)
        )
      );
      await Promise.all(promises);
    }
  }

  subscribe(topic: string, subscription: StreamSubscription) {
    if (!this.subscriptions.has(topic)) {
      this.subscriptions.set(topic, new Set());
    }
    this.subscriptions.get(topic)!.add(subscription);
    console.log(`[StreamingCore] New subscriber ${subscription.id} joined ${topic} via ${subscription.protocol}`);
  }

  unsubscribe(topic: string, subscriptionId: string) {
    const subs = this.subscriptions.get(topic);
    if (subs) {
      for (const sub of Array.from(subs)) {
        if (sub.id === subscriptionId) {
          subs.delete(sub);
          break;
        }
      }
    }
  }
}

/**
 * 2. Notification Fabric
 * Global propagation engine for cross-protocol delivery.
 */
export class NotificationFabric {
  constructor(private streamingCore: StreamingCore) {}

  async notify(userId: string, notification: { title: string, body: string, priority: 'low' | 'high' }, options: any = {}) {
    const topic = `notifications.${userId}`;
    
    // Route through StreamingCore for delivery
    await this.streamingCore.push(topic, {
      ...notification,
      timestamp: Date.now(),
      ...options
    }, { tenantId: options.tenantId || 'system' });

    console.log(`[NotificationFabric] Notification dispatched to user ${userId}`);
  }

  async broadcast(channel: string, message: any) {
    const topic = `broadcast.${channel}`;
    await this.streamingCore.push(topic, message, { tenantId: 'system' });
  }
}

/**
 * 3. Live Sync System
 * Global State Synchronization using delta-updates.
 */
export class LiveSyncSystem {
  private localCache: Map<string, any> = new Map();
  private currentVersion: number = 0;

  constructor(private streamingCore: StreamingCore) {
    this.initSyncListener();
  }

  private async initSyncListener() {
    const attemptInit = async () => {
      try {
        await eventOS.waitUntilReady();
        // Listen for global state deltas
        await eventOS.subscribe('system.state.sync', 'sync-group', async (event: Event<any>, sequence: number) => {
          const delta = event.payload as StateDelta;
          this.applyDelta(delta);
        });
      } catch (e: unknown) {
        console.error('[LiveSyncSystem] Failed to initialize EventOSBus listeners:', e);
      }
    };
    attemptInit();
  }

  private applyDelta(delta: StateDelta) {
    if (delta.version <= this.currentVersion) return; // Ignore old updates

    const current = this.localCache.get(delta.path) || {};
    
    switch (delta.op) {
      case 'set':
        this.localCache.set(delta.path, delta.value);
        break;
      case 'delete':
        this.localCache.delete(delta.path);
        break;
      case 'merge':
        this.localCache.set(delta.path, { ...current, ...delta.value });
        break;
    }
    
    this.currentVersion = delta.version;
  }

  async updateState(path: string, value: any, op: StateDelta['op'] = 'set') {
    this.currentVersion++;
    const delta: StateDelta = {
      path,
      op,
      value,
      timestamp: Date.now(),
      version: this.currentVersion
    };

    // Propagate delta to all other services
    await this.streamingCore.push('system.state.sync', delta, { tenantId: 'system' });
  }

  getState(path: string) {
    return this.localCache.get(path);
  }

  setLocalState(state: Record<string, any>, version: number) {
    this.localCache = new Map(Object.entries(state));
    this.currentVersion = version;
  }
}

/**
 * 4. State Snapshot Manager
 * Periodically snapshots global state for fast bootstrapping.
 */
export class StateSnapshotManager {
  private snapshotInterval = 60000 * 5; // 5 minutes

  constructor(
    private syncSystem: LiveSyncSystem,
    private cloudStorage: any // CloudAbstractionLayer.storage
  ) {}

  async takeSnapshot() {
    const state = Object.fromEntries(
      // This is a simplification; in reality, we'd iterate the sync system's cache
      // Since LiveSyncSystem.localCache is private, we'd need a getter or a friend class
      // For this implementation, we'll assume we can access the state.
      (this.syncSystem as any).localCache.entries()
    );

    const snapshot: GlobalStateSnapshot = {
      version: (this.syncSystem as any).currentVersion,
      timestamp: Date.now(),
      state
    };

    const buffer = Buffer.from(JSON.stringify(snapshot));
    await this.cloudStorage.uploadBlob('system-snapshots', `snapshot-${snapshot.version}.json`, buffer);
    
    console.log(`[SnapshotManager] Global state snapshot saved: v${snapshot.version}`);
  }

  async bootstrap(syncSystem: LiveSyncSystem) {
    const blobs = await this.cloudStorage.listBlobs('system-snapshots');
    if (blobs.length === 0) return;

    // Get the latest snapshot
    const latestBlob = blobs.sort().reverse()[0];
    const data = await this.cloudStorage.downloadBlob('system-snapshots', latestBlob);
    const snapshot: GlobalStateSnapshot = JSON.parse(data.toString());

    syncSystem.setLocalState(snapshot.state, snapshot.version);
    console.log(`[SnapshotManager] Bootstrapped state to v${snapshot.version}`);
  }

  startAutoSnapshot() {
    setInterval(() => this.takeSnapshot(), this.snapshotInterval);
  }
}

/**
 * Data Fabric Orchestrator
 * Integrates all components into a single interface.
 */
export class DataFabric {
  public readonly streaming: StreamingCore;
  public readonly notifications: NotificationFabric;
  public readonly sync: LiveSyncSystem;
  public readonly snapshots: StateSnapshotManager;

  constructor() {
    this.streaming = new StreamingCore();
    this.notifications = new NotificationFabric(this.streaming);
    this.sync = new LiveSyncSystem(this.streaming);
    this.snapshots = new StateSnapshotManager(this.sync, cloudAL.storage);
  }

  async initialize() {
    console.log('[DataFabric] Initializing Real-Time Data Fabric...');
    await this.snapshots.bootstrap(this.sync);
    this.snapshots.startAutoSnapshot();
    
    // Register with GlobalSystemCore for control plane management
    await globalSystemCore.registerService({
      id: 'data-fabric',
      name: 'DataFabric',
      status: 'healthy',
      version: '1.0.0',
      lastHeartbeat: Date.now(),
      capabilities: ['streaming', 'sync', 'notifications']
    });
  }

  /**
   * Route a live stream connection to the correct instance via ServiceMesh
   */
  async getStreamEndpoint(serviceName: string) {
    const instance = await serviceMesh.route(serviceName);
    return `ws://${instance.address}:${instance.port}/streams`;
  }
}

export const dataFabric = new DataFabric();
