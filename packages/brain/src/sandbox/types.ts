export interface IExecutionRuntime {
  execute(functionName: string, args: any[]): Promise<any>;
  load(moduleSource: Uint8Array | string): Promise<void>;
  terminate(): void;
}

export interface PluginManager {
  loadPlugin(metadata: PluginMetadata, source: string): Promise<PluginInstance>;
  unloadPlugin(id: string): void;
  getPlugin(id: string): PluginInstance | undefined;
  listPlugins(): PluginInstance[];
}

export interface IWasmSandbox extends IExecutionRuntime {
  /**
   * Loads a WASM module from a buffer or URL
   */
  loadModule(source: Uint8Array | string): Promise<void>;
  
  /**
   * Calls a specific exported function in the WASM module
   */
  call<T = any>(functionName: string, args: any[]): Promise<T>;
  
  /**
   * Manages the lifecycle of the sandbox
   */
  dispose(): Promise<void>;
}

export interface PluginMetadata {
  id: string;
  name: string;
  version: string;
  description: string;
  entryPoint: string;
}

export interface PluginInstance {
  metadata: PluginMetadata;
  runtime: IExecutionRuntime;
}
