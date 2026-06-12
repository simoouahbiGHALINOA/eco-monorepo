import { ModelProvider, ModelMetadata, ModelCapabilities } from '../types/index.js';

export interface ProviderInterface {
  providerId: ModelProvider;
  request(modelId: string, prompt: string, options: any): Promise<string>;
  getCapabilities(modelId: string): Promise<Partial<ModelCapabilities>>;
}

export class OpenAIProvider implements ProviderInterface {
  providerId: ModelProvider = 'openai';
  async request(modelId: string, prompt: string, options: any) {
    return `OpenAI response for ${modelId}: ${prompt}`;
  }
  async getCapabilities(modelId: string) {
    return {
      contextWindow: 128000,
      maxOutputTokens: 4096,
      supportsVision: true,
      supportsTools: true,
      modalities: ['text', 'image'] as ('text' | 'image' | 'audio' | 'video')[]
    };
  }
}

export class AnthropicProvider implements ProviderInterface {
  providerId: ModelProvider = 'anthropic';
  async request(modelId: string, prompt: string, options: any) {
    return `Anthropic response for ${modelId}: ${prompt}`;
  }
  async getCapabilities(modelId: string) {
    return {
      contextWindow: 200000,
      maxOutputTokens: 4096,
      supportsVision: true,
      supportsTools: true,
      modalities: ['text', 'image'] as ('text' | 'image' | 'audio' | 'video')[]
    };
  }
}

export class ProviderManager {
  private providers: Map<ModelProvider, ProviderInterface> = new Map();

  registerProvider(provider: ProviderInterface) {
    this.providers.set(provider.providerId, provider);
  }

  getProvider(providerId: ModelProvider): ProviderInterface | undefined {
    return this.providers.get(providerId);
  }
}

export const providerManager = new ProviderManager();
