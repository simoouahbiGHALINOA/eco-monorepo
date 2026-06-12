import { Skill, LearningPath, BenchmarkResult } from '../types';

export class SkillTracker {
  private skills: Map<string, Skill> = new Map();

  trackSkill(agentId: string, skill: Skill) {
    this.skills.set(`${agentId}:${skill.id}`, skill);
  }

  getSkillsForAgent(agentId: string): Skill[] {
    return Array.from(this.skills.values()).filter(s => 
      this.skills.has(`${agentId}:${s.id}`)
    );
  }

  updateProficiency(agentId: string, skillId: string, newLevel: number) {
    const key = `${agentId}:${skillId}`;
    const skill = this.skills.get(key);
    if (skill) {
      skill.proficiency = Math.min(1, Math.max(0, newLevel));
      skill.lastUpdated = new Date();
    }
  }
}
