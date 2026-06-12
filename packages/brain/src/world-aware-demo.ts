import { DecisionOrchestrator } from './decision-orchestrator.js';
import { WorldStateEngine } from './world/world-state-engine.js';
import { EconomyManager } from './economy/economy-manager.js';
import { eventOS } from './event-os-bus.js';

async function runWorldAwareDemo() {
  console.log('🚀 Starting World-Aware Brain Integration Demo...');

  // 1. Setup World State
  const worldState = new WorldStateEngine();
  
  // Agent A: Close to requester, capable of 'general-purpose-worker'
  worldState.upsertEntity({
    id: 'agent-alpha',
    type: 'Agent',
    coordinates: { x: 1, y: 1, z: 0 },
    capabilities: ['general-purpose-worker'],
    state: 'idle',
    metadata: { name: 'Alpha Worker' }
  });

  // Agent B: Far from requester, capable of 'general-purpose-worker'
  worldState.upsertEntity({
    id: 'agent-beta',
    type: 'Agent',
    coordinates: { x: 100, y: 100, z: 0 },
    capabilities: ['general-purpose-worker'],
    state: 'idle',
    metadata: { name: 'Beta Worker' }
  });

  // 2. Setup Economy
  const economy = new EconomyManager();
  const requesterId = 'user-123';
  economy.registerEntity(requesterId, 1000); // Give user some credits
  economy.registerEntity('agent-alpha', 0);
  economy.registerEntity('agent-beta', 0);

  // 3. Initialize Orchestrator
  const orchestrator = new DecisionOrchestrator();

  // 4. Simulate a Task Request
  const request = {
    goal: 'perform a simple ping task',
    constraints: [],
    priority: 'medium' as const,
    context: { 
      id: 'req-001',
      type: 'simple_task',
      requesterId: requesterId,
      location: { x: 0, y: 0, z: 0 },
      payload: { action: 'ping' }
    }
  };

  console.log(`\n--- Requesting task from ${requesterId} at (0,0,0) ---`);
  
  // We simulate the orchestration flow
  // In this demo, we mock the AIIntent since we are testing the orchestrator logic
  const mockAIIntent = {
    goal: request.goal,
    steps: [{ id: 'ping', description: 'ping', action: 'ping', params: {}, dependsOn: [] }]
  };

  await orchestrator.orchestrate(request as any, mockAIIntent);

  // 5. Verify Results
  console.log('\n--- Final State Verification ---');
  
  const balances = economy.getBalances();
  console.log('Balances:', balances);
  
  const alphaBalance = balances['agent-alpha'] || 0;
  const betaBalance = balances['agent-beta'] || 0;
  
  if (alphaBalance > 0 && betaBalance === 0) {
    console.log('✅ SUCCESS: Agent Alpha (nearest) was selected and rewarded.');
  } else {
    console.log('❌ FAILURE: Routing or Reward failed.');
  }

  const userBalance = balances[requesterId];
  if (userBalance !== undefined && userBalance < 1000) {
    console.log(`✅ SUCCESS: Requester was charged. New balance: ${userBalance}`);
  } else {
    console.log('❌ FAILURE: Requester was not charged.');
  }
}

runWorldAwareDemo().catch(console.error);
