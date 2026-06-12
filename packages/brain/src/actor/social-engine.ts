import { AutonomousActor } from './actor.js';
import { EntityId } from '../economy/types.js';

export class SocialEngine {
  constructor(private economyManager: any) {}

  /**
   * Logic for sharing information or compute between agents.
   * Influenced by the agent's personality (cooperation trait).
   */
  public async cooperate(sender: AutonomousActor, target: AutonomousActor, resource: { type: string, value: any }) {
    const senderPersonality = sender.getPersonality();
    const targetPersonality = target.getPersonality();

    console.log(`[SocialEngine] ${sender.getId()} attempting to cooperate with ${target.getId()} regarding ${resource.type}`);

    // Cooperation probability based on both agents' cooperation traits
    const cooperationChance = (senderPersonality.cooperation + targetPersonality.cooperation) / 2;
    
    if (Math.random() <= cooperationChance) {
      console.log(`[SocialEngine] Cooperation successful! ${sender.getId()} shared ${resource.type} with ${target.getId()}`);
      
      // Reward both for cooperative behavior
      this.economyManager.rewardAchievement(sender.getId() as EntityId, 'cooperative_behavior');
      this.economyManager.rewardAchievement(target.getId() as EntityId, 'cooperative_behavior');
      
      return { success: true, sharedResource: resource };
    } else {
      console.log(`[SocialEngine] Cooperation failed between ${sender.getId()} and ${target.getId()}`);
      return { success: false, reason: 'Lack of trust or cooperation' };
    }
  }

  /**
   * Logic for contesting a resource.
   * Influenced by the agent's personality (ambition trait).
   */
  public async compete(agentA: AutonomousActor, agentB: AutonomousActor, resourceId: string) {
    const personalityA = agentA.getPersonality();
    const personalityB = agentB.getPersonality();

    console.log(`[SocialEngine] ${agentA.getId()} and ${agentB.getId()} are competing for resource ${resourceId}`);

    // Competition strength based on ambition and a random factor
    const strengthA = personalityA.ambition * Math.random();
    const strengthB = personalityB.ambition * Math.random();

    if (strengthA > strengthB) {
      console.log(`[SocialEngine] ${agentA.getId()} won the competition for ${resourceId}`);
      return { winner: agentA.getId() };
    } else {
      console.log(`[SocialEngine] ${agentB.getId()} won the competition for ${resourceId}`);
      return { winner: agentB.getId() };
    }
  }
}