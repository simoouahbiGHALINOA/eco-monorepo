import { IPlugin } from '../sdk';

export class PluginRegistry {
  private plugins: Map<string, IPlugin> = new Map();

  registerPlugin(plugin: IPlugin): void {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin with name ${plugin.name} is already registered.`);
    }
    this.plugins.set(plugin.name, plugin);
  }

  getPlugin(name: string): IPlugin | undefined {
    return this.plugins.get(name);
  }

  listPlugins(): IPlugin[] {
    return Array.from(this.plugins.values());
  }

  unregisterPlugin(name: string): void {
    this.plugins.delete(name);
  }
}
