import { WorldStateEngine } from '../world/world-state-engine.js';
import { Entity } from '../world/types.js';

async function runDemo() {
  console.log('--- WorldStateEngine Demo ---');
  const engine = new WorldStateEngine();

  // 1. Setup Entities
  const entities: Entity[] = [
    {
      id: 'agent-1',
      type: 'Agent',
      state: 'active',
      capabilities: ['coding', 'analysis'],
      coordinates: { x: 0, y: 0, z: 0 },
      metadata: { name: 'Alpha' }
    },
    {
      id: 'agent-2',
      type: 'Agent',
      state: 'idle',
      capabilities: ['coding', 'deployment'],
      coordinates: { x: 10, y: 10, z: 0 },
      metadata: { name: 'Beta' }
    },
    {
      id: 'service-1',
      type: 'Service',
      state: 'active',
      capabilities: ['database'],
      coordinates: { x: 5, y: 5, z: 5 },
      metadata: { name: 'DB-Cluster' }
    },
    {
      id: 'user-1',
      type: 'User',
      state: 'active',
      capabilities: [],
      coordinates: { x: 1, y: 1, z: 1 },
      metadata: { name: 'Alice' }
    }
  ];

  entities.forEach(e => engine.upsertEntity(e));
  console.log('Entities initialized.');

  // 2. Proximity Query
  const queryPoint = { x: 1, y: 1, z: 0 };
  const nearest = engine.findNearest(queryPoint, 2);
  console.log(`Nearest to {1,1,0}:`, nearest.map((r: any) => `${r.entity.id} (dist: ${r.distance.toFixed(2)})`));

  // 3. Capability-based Proximity Query (DecisionOrchestrator use case)
  const capabilityNeeded = 'coding';
  const closestCoder = engine.findNearestCapable(queryPoint, capabilityNeeded);
  console.log(`Closest entity with capability '${capabilityNeeded}' to {1,1,0}:`, closestCoder?.entity.id);

  // 4. State Update
  console.log('Updating agent-2 to active...');
  engine.updateEntityState('agent-2', 'active');
  console.log('Agent-2 state:', engine.getEntity('agent-2')?.state);

  // 5. Snapshot and Restore
  console.log('Creating snapshot...');
  const snapshot = engine.createSnapshot();
  
  console.log('Removing all entities...');
  engine.getAllEntities().forEach((e: any) => engine.removeEntity(e.id));
  console.log('Entity count after clear:', engine.getAllEntities().length);

  console.log('Restoring from snapshot...');
  engine.restoreSnapshot(snapshot);
  console.log('Entity count after restore:', engine.getAllEntities().length);

  console.log('--- Demo Completed ---');
}

runDemo().catch(console.error);
