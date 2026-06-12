import { Milestone, GoalStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class MilestoneEngine {
  /**
   * Simple logic to break a goal description into milestones.
   * In a real scenario, this might use an LLM or a template system.
   */
  async generateMilestones(goalDescription: string): Promise<Milestone[]> {
    // Mock decomposition logic
    const mockMilestones = [
      {
        id: uuidv4(),
        description: `Initial research and planning for: ${goalDescription}`,
        status: GoalStatus.PENDING,
        completionCriteria: 'Research document completed',
        order: 1,
      },
      {
        id: uuidv4(),
        description: `Implementation of core components for: ${goalDescription}`,
        status: GoalStatus.PENDING,
        completionCriteria: 'Core components functional',
        order: 2,
      },
      {
        id: uuidv4(),
        description: `Testing and validation of: ${goalDescription}`,
        status: GoalStatus.PENDING,
        completionCriteria: 'All tests passed',
        order: 3,
      },
    ];

    return mockMilestones;
  }
}
