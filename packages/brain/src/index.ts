
async function getStorage() {
  try {
// @ts-ignore
    return await import('../../storage/src/index.ts');
  } catch (e) {
    console.warn('[Brain] Failed to import @eco/storage');
    throw e;
  }
}

export * from './types.js';
export * from './event-os-bus.js';
export * from './event-sourcing.js';
export * from './event-replay.js';
export * from './global-sync.js';
export * from './event-registry.js';
export * from './permissions.js';
export * from './tenancy.js';
export * from './ai-orchestrator.js';
export * from './gateway-brain.js';
export * from './control-plane.js';
export * from './execution-engine.js';
export * from './decision-orchestrator.js';
export * from './system-core.js';
export * from './model-router.js';
export * from '@eco/memory-graph';
export * from './context-fabric.js';
export * from './agent-orchestrator.js';
export * from './security-layer.js';
export * from './data-fabric.js';

getStorage().then(storage => {
});

export { ObservabilityLayer } from './observability-layer.js';
export { Brain } from './brain.js';
export { eventOS } from './event-os-bus.js';
