import { IPlugin, PluginContext } from '../sdk';
import { PluginRegistry } from '../registry';

export class PluginRuntime {
  private registry: PluginRegistry;
  private activePlugins: Map<string, PluginContext> = new Map();
  private pluginStates: Map<string, Map<string, any>> = new Map();

  constructor(registry: PluginRegistry) {
    this.registry = registry;
  }

  async loadPlugin(name: string): Promise<void> {
    const plugin = this.registry.getPlugin(name);
    if (!plugin) {
      throw new Error(`Plugin ${name} not found in registry.`);
    }

    if (!this.pluginStates.has(name)) {
      this.pluginStates.set(name, new Map());
    }

    const stateMap = this.pluginStates.get(name)!;

    const context: PluginContext = {
      system: {
        log: (message, level) => console.log(`[Runtime][${name}] [${level.toUpperCase()}] ${message}`),
        getState: (key) => stateMap.get(key),
        setState: (key, value) => {
          stateMap.set(key, value);
          console.log(`[Runtime][${name}] Setting state ${key} = ${value}`);
        }
      },
      capabilities: []
    };

    await plugin.initialize(context);
    this.activePlugins.set(name, context);
  }

  async executePluginAction(name: string, action: string, data: any): Promise<any> {
    const plugin = this.registry.getPlugin(name);
    if (!plugin) {
      throw new Error(`Plugin ${name} not found.`);
    }
    
    if (!this.activePlugins.has(name)) {
      throw new Error(`Plugin ${name} is not loaded.`);
    }

    return await plugin.execute(action, data);
  }

  async unloadPlugin(name: string): Promise<void> {
    const plugin = this.registry.getPlugin(name);
    if (plugin) {
      await plugin.shutdown();
    }
    this.activePlugins.delete(name);
    this.pluginStates.delete(name);
  }

  async shutdownAll(): Promise<void> {
    const plugins = this.registry.listPlugins();
    await Promise.all(plugins.map(p => this.unloadPlugin(p.name)));
  }
}
