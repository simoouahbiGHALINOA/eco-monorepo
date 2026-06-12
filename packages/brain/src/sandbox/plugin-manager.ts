import { WasmSandbox } from './wasm-sandbox.js';
import { PluginManager, PluginInstance, PluginMetadata } from './types.js';
import * as fs from 'fs/promises';
import * as path from 'path';

export class WasmPluginManager {
  private plugins: Map<string, PluginInstance> = new Map();

  async loadPluginFromPath(filePath: string, metadata: PluginMetadata): Promise<PluginInstance> {
    const buffer = await fs.readFile(filePath);
    const sandbox = new WasmSandbox();
    await sandbox.loadModule(buffer);

    const instance: PluginInstance = {
      metadata,
      runtime: sandbox,
    };

    this.plugins.set(metadata.id, instance);
    return instance;
  }

  async loadPluginFromUrl(url: string, metadata: PluginMetadata): Promise<PluginInstance> {
    const sandbox = new WasmSandbox();
    await sandbox.loadModule(url);

    const instance: PluginInstance = {
      metadata,
      runtime: sandbox,
    };

    this.plugins.set(metadata.id, instance);
    return instance;
  }

  getPlugin(id: string): PluginInstance | undefined {
    return this.plugins.get(id);
  }

  async unloadPlugin(id: string): Promise<void> {
    const plugin = this.plugins.get(id);
    if (plugin) {
      await plugin.runtime.terminate();
      this.plugins.delete(id);
    }
  }

  async executePluginTask(pluginId: string, functionName: string, args: any[]): Promise<any> {
    const plugin = this.getPlugin(pluginId);
    if (!plugin) {
      throw new Error(`Plugin ${pluginId} not found`);
    }
    return plugin.runtime.execute(functionName, args);
  }
}
