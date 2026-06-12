export * from './actor.js';
export interface AIRequest {
    prompt: string;
    context?: any[];
    model?: string;
    temperature?: number;
    topP?: number;
    maxTokens?: number;
    complexity?: 'low' | 'medium' | 'high';
    priority?: 'low' | 'medium' | 'high';
}
export interface AIResponse {
    content: string;
    usage: {
        promptTokens: number;
        completionTokens: number;
    };
    sources?: {
        id: string;
        content: string;
        score: number;
    }[];
    modelUsed: string;
}
export interface AgentTask {
    id: string;
    goal: string;
    input: any;
    status: 'pending' | 'running' | 'completed' | 'failed';
    assignedAgent?: string;
    result?: any;
    dependencies: string[];
}
export type AgentState = {
    status: 'idle' | 'busy' | 'error';
    currentTask: string | null;
};
