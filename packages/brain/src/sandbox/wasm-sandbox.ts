import { IWasmSandbox, IExecutionRuntime } from './types.js';

export class WasmSandbox implements IWasmSandbox {
  private instance: WebAssembly.Instance | null = null;
  private module: WebAssembly.Module | null = null;

  async loadModule(source: Uint8Array | string): Promise<void> {
    try {
      let buffer: Uint8Array;
      if (typeof source === 'string') {
        const response = await fetch(source);
        buffer = new Uint8Array(await response.arrayBuffer());
      } else {
        buffer = source;
      }

      const { instance, module } = await WebAssembly.instantiate(buffer, {
        env: {
          memory: new WebAssembly.Memory({ initial: 256 }),
          abort: (msg: number) => {
            console.error(`WASM Abort: ${msg}`);
          },
          // Add other host imports here as needed
        },
      }) as any;
      this.instance = instance;
      this.module = module;
    } catch (error: unknown) {
      console.error('Failed to load WASM module:', error);
      throw new Error(`WasmSandbox load error: ${error}`);
    }
  }

  async load(moduleSource: Uint8Array | string): Promise<void> {
    await this.loadModule(moduleSource);
  }

  async call<T = any>(functionName: string, args: any[]): Promise<T> {
    if (!this.instance) {
      throw new Error('WASM module not loaded');
    }

    const func = this.instance.exports[functionName];
    if (typeof func !== 'function') {
      throw new Error(`Function ${functionName} not found in WASM exports`);
    }

    try {
      // Note: This is a simplified implementation. 
      // Real WASM interaction often requires memory manipulation for strings/objects.
      return await func(...args);
    } catch (error: unknown) {
      console.error(`Error calling WASM function ${functionName}:`, error);
      throw error;
    }
  }

  async execute(functionName: string, args: any[]): Promise<any> {
    return this.call(functionName, args);
  }

  terminate(): void {
    this.instance = null;
    this.module = null;
  }

  async dispose(): Promise<void> {
    this.terminate();
  }
}
