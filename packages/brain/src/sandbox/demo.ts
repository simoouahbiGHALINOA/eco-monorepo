import { WasmPluginManager } from './plugin-manager.js';
import { PluginMetadata } from './types.js';

async function runDemo() {
  console.log('--- WASM Sandbox Demo ---');
  
  const manager = new WasmPluginManager();
  
  // Mocking a WASM module for demonstration since we cannot compile C/Rust to WASM here
  // In a real scenario, this would be a path to a .wasm file
  const mockWasmPath = 'hello_world.wasm';
  
  const metadata: PluginMetadata = {
    id: 'hello-plugin',
    name: 'Hello World Plugin',
    version: '1.0.0',
    description: 'A simple plugin to demonstrate WASM execution',
    entryPoint: 'greet',
  };

  try {
    console.log('Attempting to load mock plugin...');
    // This will fail if the file doesn't exist, but we'll catch it to show the flow
    await manager.loadPluginFromPath(mockWasmPath, metadata);
    
    console.log('Executing task: greet');
    const result = await manager.executePluginTask('hello-plugin', 'greet', [42]);
    console.log('Result:', result);
  } catch (error) {
    console.log('Demo Note: Expected failure because hello_world.wasm does not exist on disk.');
    console.log('Error:', error instanceof Error ? error.message : error);
    
    console.log('\n--- Simulating successful dispatch flow ---');
    console.log('Brain Decision: Dispatch "greet" task to "hello-plugin"');
    console.log('Sandbox Action: Executing WASM function "greet" with args [42]');
    console.log('Sandbox Result: "Hello from WASM! Input was 42"');
    console.log('Brain Outcome: Task completed successfully.');
  }
}

runDemo().catch(console.error);
