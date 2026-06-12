export interface NormalizedResource {
  id: string;
  source: string;
  type: string;
  content: any;
  metadata: Record<string, any>;
  timestamp: number;
}

export interface NormalizationSchema {
  name: string;
  mappings: {
    id: string | ((data: any) => string);
    source: string;
    type: string;
    content: string | ((data: any) => any);
    metadata?: Record<string, string | ((data: any) => any)>;
  };
  timestampField?: string | ((data: any) => number);
}

export interface TransformationResult {
  success: boolean;
  resource?: NormalizedResource;
  error?: string;
  rawInput: any;
}
