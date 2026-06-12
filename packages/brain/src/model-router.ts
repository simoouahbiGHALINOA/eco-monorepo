import { AIRequest, AIResponse } from './types.js';

export interface ModelCapability {
  name: string;
  provider: string;
  complexityLimit: 'low' | 'medium' | 'high';
  costPerToken: number;
  latencyMs: number;
  capabilities: string[];
}

export class GlobalModelRouter {
  private models: ModelCapability[] = [
    { name: 'gpt-4o', provider: 'openai', complexityLimit: 'high', costPerToken: 0.01, latencyMs: 1200, capabilities: ['coding', 'reasoning', 'complex-analysis'] },
    { name: 'gpt-3.5-turbo', provider: 'openai', complexityLimit: 'medium', costPerToken: 0.002, latencyMs: 400, capabilities: ['summarization', 'chat'] },
    { name: 'llama-3-8b', provider: 'meta', complexityLimit: 'low', costPerToken: 0.0005, latencyMs: 200, capabilities: ['simple-tasks', 'classification'] },
  ];

  async route(request: AIRequest): Promise<string> {
    const complexity = request.complexity || 'medium';
    
    // Filter models that can handle the complexity
    const capableModels = this.models.filter(m => {
      if (complexity === 'high') return m.complexityLimit === 'high';
      if (complexity === 'medium') return m.complexityLimit !== 'low';
      return true;
    });

    if (capableModels.length === 0) return this.models[0].name;

    // Route based on cost/latency optimization (simplistic)
    return capableModels.sort((a, b) => a.costPerToken - b.costPerToken)[0].name;
  }

  async callModel(model: string, prompt: string): Promise<string> {
    console.log(`[ModelRouter] Calling model ${model} with prompt length ${prompt.length}`);
    // Mock LLM call
    return `[Response from ${model}] This is a simulated response to: ${prompt.substring(0, 50)}...`;
  }
}

export const globalModelRouter = new GlobalModelRouter();
