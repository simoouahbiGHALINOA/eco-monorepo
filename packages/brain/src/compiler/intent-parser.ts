import { AIIntent, IntentStep, TaskId } from './types.js';
export type { IntentStep, TaskId };

export interface Intent {
  goal: string;
  constraints: string[];
  priority: 'low' | 'medium' | 'high';
  context: Record<string, any>;
}

export class IntentParser {
  /**
   * Parses a natural language string into a structured Intent object.
   * In a real scenario, this would call an LLM. Here we implement a rule-based 
   * mock that simulates intent extraction.
   */
  async parse(text: string, context: Record<string, any> = {}): Promise<Intent> {
    console.log(`[IntentParser] Parsing request: "${text}"`);
    
    // Simulate LLM processing delay
    await new Promise(resolve => setTimeout(resolve, 50));

    const lowerText = text.toLowerCase();
    
        // Basic priority detection
    let priority: 'low' | 'medium' | 'high' = 'medium';
    if (lowerText.includes('urgent') || lowerText.includes('immediately') || lowerText.includes('critical')) {
      priority = 'high';
    } else if (lowerText.includes('whenever') || lowerText.includes('low priority')) {
      priority = 'low';
    }

    // Basic constraint detection
    const constraints: string[] = [];
    if (lowerText.includes('without') || lowerText.includes('no')) {
      constraints.push('Avoid restricted methods mentioned in prompt');
    }
    if (lowerText.includes('fast') || lowerText.includes('quickly')) {
      constraints.push('Optimize for latency');
    }

    return {
      goal: text,
      constraints,
      priority,
      context
    };
  }

  /**
   * Converts a structured Intent into an AIIntent that the WorkflowCompiler understands.
   * This acts as the bridge between "What the user wants" and "How the system does it".
   */
  async translateToAIIntent(intent: Intent): Promise<AIIntent> {
    console.log(`[IntentParser] Translating intent to AIIntent for goal: ${intent.goal}`);
    
    // This is where the "Reasoning" happens. 
    // We simulate the breakdown of a goal into steps.
    const steps = this.simulateGoalBreakdown(intent);

    return {
      goal: intent.goal,
      steps: steps
    };
  }

  private simulateGoalBreakdown(intent: Intent): AIIntent['steps'] {
    const goal = intent.goal.toLowerCase();
    
    // Mocked reasoning logic for specific common goals
    if (goal.includes('search') || goal.includes('find')) {
      return [
        {
          id: 'search_query',
          description: 'Perform semantic search for the requested information',
          action: 'search_index',
          params: { query: intent.goal },
          dependsOn: []
        },
        {
          id: 'summarize_results',
          description: 'Summarize the search results for the user',
          action: 'summarize_text',
          params: { source: 'search_query' },
          dependsOn: ['search_query']
        }
      ];
    }

    if (goal.includes('analyze') || goal.includes('report')) {
      return [
        {
          id: 'fetch_data',
          description: 'Fetch relevant data from the knowledge graph',
          action: 'kg_query',
          params: { query: intent.goal },
          dependsOn: []
        },
        {
          id: 'analyze_data',
          description: 'Analyze the fetched data',
          action: 'analyze_data',
          params: { data: 'fetch_data' },
          dependsOn: ['fetch_data']
        },
        {
          id: 'generate_report',
          description: 'Generate a final report',
          action: 'generate_report',
          params: { analysis: 'analyze_data' },
          dependsOn: ['analyze_data']
        }
      ];
    }

    // Default generic breakdown
    return [
      {
        id: 'process_request',
        description: 'Process the general request',
        action: 'general_process',
        params: { input: intent.goal },
        dependsOn: []
      }
    ];
  }
}
