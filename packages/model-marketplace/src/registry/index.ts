import { ModelMetadata, ModelProvider } from '../types/index.js';

export class ModelRegistry {
  private models: Map<string, ModelMetadata> = new Map();

  registerModel(model: ModelMetadata) {
    this.models.set(model.id, model);
    return model;
  }

  getModel(id: string): ModelMetadata | undefined {
    return this.models.get(id);
  }

  listModels(filter?: { provider?: ModelProvider; category?: string }) {
    const allModels = Array.from(this.models.values());
    return allModels.filter(m => {
      if (filter?.provider && m.provider !== filter.provider) return false;
      if (filter?.category && m.category !== filter.category) return false;
      return true;
    });
  }

  updateBenchmarks(id: string, benchmarks: Record<string, number>) {
    const model = this.getModel(id);
    if (model) {
      model.benchmarks = { ...model.benchmarks, ...benchmarks };
    }
  }
}

export const registry = new ModelRegistry();
