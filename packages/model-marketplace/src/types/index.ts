export type ModelProvider = 'openai' | 'anthropic' | 'local' | 'mistral' | 'google';

export interface ModelCapabilities {
  contextWindow: number;
  maxOutputTokens: number;
  supportsVision: boolean;
  supportsTools: boolean;
  modalities: ('text' | 'image' | 'audio' | 'video')[];
}

export interface ModelMetadata {
  id: string;
  name: string;
  version: string;
  provider: ModelProvider;
  capabilities: ModelCapabilities;
  benchmarks: Record<string, number>;
  pricing: {
    inputTokenPrice: number; // per 1k tokens
    outputTokenPrice: number; // per 1k tokens
  };
  category: 'reasoning' | 'creative' | 'coding' | 'general';
  status: 'stable' | 'beta' | 'deprecated';
}

export interface ModelReview {
  userId: string;
  modelId: string;
  rating: number; // 1-5
  comment: string;
  timestamp: Date;
  reliabilityScore: number;
}

export interface BillingTier {
  id: string;
  name: string;
  monthlyLimit: number;
  tokenPriceMultiplier: number;
  features: string[];
}

export interface UsageStats {
  modelId: string;
  totalTokens: number;
  totalCost: number;
  requestCount: number;
}
