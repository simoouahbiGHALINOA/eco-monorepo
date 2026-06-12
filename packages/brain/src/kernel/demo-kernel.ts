import { ExecutionKernel, KernelConfig } from './index.js';
import { Priority } from './types.js';

async function runDemo() {
  console.log('--- Starting ExecutionKernel Golden Thread Demo ---');

  const config: KernelConfig = {
    initialResources: {
      cpu: 100,
      gpu: 100,
      memory: 1024,
    },
  };

  const kernel = new ExecutionKernel(config);

  const tasks = [
    {
      id: 'task-1',
      priority: 'HIGH' as Priority,
      requirements: { cpu: 20, memory: 128 },
      entityId: 'agent-1',
      action: async () => {
        console.log('[Task 1] Executing... (simulating work)');
        await new Promise(resolve => setTimeout(resolve, 100));
        return 'Task 1 Result';
      },
    },
    {
      id: 'task-2',
      priority: 'LOW' as Priority,
      requirements: { cpu: 10, memory: 64 },
      entityId: 'agent-2',
      action: async () => {
        console.log('[Task 2] Executing... (simulating work)');
        await new Promise(resolve => setTimeout(resolve, 50));
        return 'Task 2 Result';
      },
    },
    {
      id: 'task-3',
      priority: 'CRITICAL' as Priority,
      requirements: { cpu: 50, memory: 256 },
      entityId: 'agent-1',
      action: async () => {
        console.log('[Task 3] Executing... (simulating critical work)');
        await new Promise(resolve => setTimeout(resolve, 150));
        return 'Task 3 Result';
      },
    },
  ];

  try {
    console.log('Submitting tasks to kernel...');
    for (const task of tasks) {
      const taskId = await kernel.execute(task);
      console.log(`Task ${taskId} submitted.`);
    }

    // Wait for tasks to complete (since scheduler is async)
    let completed = 0;
    const totalTasks = tasks.length;
    
    while (completed < totalTasks) {
      const states = tasks.map(t => kernel.lifecycleManager.getState(t.id));
      completed = states.filter(s => s === 'IDLE' || s === 'FAILED').length;
      
      if (completed < totalTasks) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log('\n--- Demo Results ---');
    tasks.forEach(t => {
      console.log(`Task ${t.id}: Final State = ${kernel.lifecycleManager.getState(t.id)}`);
    });

    console.log('\nFinal Resource State:', kernel.resourceAllocator.getAvailableResources());
    console.log('Demo completed successfully!');
  } catch (error) {
    console.error('Demo failed:', error);
    process.exit(1);
  }
}

runDemo();
