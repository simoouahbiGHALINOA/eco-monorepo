import { Brain } from '../brain.js';
import { KernelConfig } from '../kernel/index.js';

async function runDemo() {
  console.log('🚀 Starting Brain Full-Flow Demo...');

  const config: KernelConfig = {
    initialResources: {
      cpu: 100,
      memory: 4096,
      gpu: 2,
      timeLimit: 60000
    }
  };

  const brain = new Brain(config);

  const testRequests = [
    "Find the latest updates on quantum computing and summarize them",
    "Analyze the current market trends for AI agents and generate a report",
    "Just a general hello request"
  ];

  for (const request of testRequests) {
    try {
      const result = await brain.processRequest(request);
      console.log(`✅ Successfully processed: "${request}"`);
      console.log(`   - Tasks planned: ${result.graph.nodes.size}`);
      console.log(`   - Execution IDs: ${JSON.stringify(result.executionIds)}`);
    } catch (error) {
      console.error(`❌ Error processing "${request}":`, error);
    }
    console.log('--------------------------------------------------');
  }

  console.log('\nDemo completed successfully!');
}

runDemo().catch(console.error);
