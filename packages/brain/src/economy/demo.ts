import { EconomyManager } from './economy-manager.js';
import { DEFAULT_ECONOMY_CONFIG } from './types.js';

async function runEconomyDemo() {
  console.log('--- Economy Manager Demo ---');
  const economy = new EconomyManager(DEFAULT_ECONOMY_CONFIG);

  const agentId = 'agent-001';
  const serviceId = 'llm-service';

  // 1. Registration
  economy.registerEntity(agentId, 50); // Start with 50 credits
  economy.registerEntity(serviceId, 0);
  console.log(`Initial Balance for ${agentId}: ${economy.getBalance(agentId)}`);

  // 2. Spending credits (Successful)
  console.log('\n--- Testing Operations ---');
  const canAffordLLM = economy.canAfford(agentId, 'llmCall');
  console.log(`Can afford LLM call? ${canAffordLLM}`);
  
  if (economy.chargeOperation(agentId, 'llmCall')) {
    console.log(`Successfully charged for LLM call. New balance: ${economy.getBalance(agentId)}`);
  }

  // 3. Spending credits (Multiple operations)
  economy.chargeOperation(agentId, 'wasmExecution');
  economy.chargeOperation(agentId, 'wasmExecution');
  economy.chargeOperation(agentId, 'memoryRetrieval');
  console.log(`Balance after several operations: ${economy.getBalance(agentId)}`);

  // 4. Insufficient funds test
  console.log('\n--- Testing Budget Limits ---');
  // Drain the agent
  economy.charge(agentId, 30, 'Heavy computation');
  console.log(`Balance before failure: ${economy.getBalance(agentId)}`);

  const success = economy.chargeOperation(agentId, 'llmCall');
  console.log(`Attempting LLM call with low funds... Success: ${success}`);
  if (!success) {
    console.log('Agent failed to execute task due to insufficient credits!');
  }

  // 5. Incentive Loop (Earning credits)
  console.log('\n--- Testing Incentive Loop ---');
  console.log('Agent completes a complex task...');
  economy.rewardAchievement(agentId, 'taskCompletion');
  console.log(`Balance after task completion: ${economy.getBalance(agentId)}`);

  console.log('Agent optimizes its own code...');
  economy.rewardAchievement(agentId, 'optimization');
  console.log(`Balance after optimization: ${economy.getBalance(agentId)}`);

  // 6. Transfer
  console.log('\n--- Testing Transfers ---');
  const transferSuccess = economy.transfer(agentId, serviceId, 10, 'Payment for premium API access');
  console.log(`Transfer 10 credits to service: ${transferSuccess}`);
  console.log(`Agent balance: ${economy.getBalance(agentId)}`);
  console.log(`Service balance: ${economy.getBalance(serviceId)}`);

  console.log('\n--- Final Ledger ---');
  console.table(economy.getLedger());
}

runEconomyDemo().catch(console.error);
