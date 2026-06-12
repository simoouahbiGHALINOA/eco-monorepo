export interface NormalizedResource {
    id: string;
    type: string;
    content: any;
    metadata: Record<string, any>;
    timestamp: number;
}
