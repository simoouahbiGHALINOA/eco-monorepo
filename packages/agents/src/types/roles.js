"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROLE_DEFINITIONS = void 0;
exports.ROLE_DEFINITIONS = {
    worker: {
        role: 'worker',
        capabilities: { computationPower: 0.8, creativeCapacity: 0.3, analyticalDepth: 0.4, socialIntelligence: 0.3, specializedSkills: ['execution', 'data-processing'] },
        permissions: { canAccessFinancials: false, canModifyCodebase: false, canInitiateCollaboration: true, canOverrideDecisions: false, canAllocateResources: false },
        objectives: { primaryGoal: 'Efficient task execution', secondaryGoals: ['Minimize error rate', 'Optimize throughput'], successMetrics: { throughput: 1.0, accuracy: 0.9 } },
        hierarchyLevel: 1,
    },
    researcher: {
        role: 'researcher',
        capabilities: { computationPower: 0.5, creativeCapacity: 0.7, analyticalDepth: 0.9, socialIntelligence: 0.5, specializedSkills: ['information-retrieval', 'synthesis', 'hypothesis-generation'] },
        permissions: { canAccessFinancials: false, canModifyCodebase: false, canInitiateCollaboration: true, canOverrideDecisions: false, canAllocateResources: false },
        objectives: { primaryGoal: 'Knowledge discovery', secondaryGoals: ['Validate hypotheses', 'Expand knowledge graph'], successMetrics: { discoveryRate: 1.0, accuracy: 0.8 } },
        hierarchyLevel: 2,
    },
    coder: {
        role: 'coder',
        capabilities: { computationPower: 0.7, creativeCapacity: 0.6, analyticalDepth: 0.8, socialIntelligence: 0.4, specializedSkills: ['software-architecture', 'implementation', 'debugging'] },
        permissions: { canAccessFinancials: false, canModifyCodebase: true, canInitiateCollaboration: true, canOverrideDecisions: false, canAllocateResources: false },
        objectives: { primaryGoal: 'System implementation', secondaryGoals: ['Code quality', 'Performance optimization'], successMetrics: { stability: 0.9, featureCompletion: 1.0 } },
        hierarchyLevel: 2,
    },
    planner: {
        role: 'planner',
        capabilities: { computationPower: 0.6, creativeCapacity: 0.8, analyticalDepth: 0.8, socialIntelligence: 0.7, specializedSkills: ['strategic-planning', 'resource-allocation', 'risk-assessment'] },
        permissions: { canAccessFinancials: true, canModifyCodebase: false, canInitiateCollaboration: true, canOverrideDecisions: true, canAllocateResources: true },
        objectives: { primaryGoal: 'Strategic alignment', secondaryGoals: ['Goal decomposition', 'Timeline optimization'], successMetrics: { goalAttainment: 1.0, efficiency: 0.8 } },
        hierarchyLevel: 3,
    },
    financial: {
        role: 'financial',
        capabilities: { computationPower: 0.7, creativeCapacity: 0.4, analyticalDepth: 0.9, socialIntelligence: 0.6, specializedSkills: ['budgeting', 'token-economics', 'cost-benefit-analysis'] },
        permissions: { canAccessFinancials: true, canModifyCodebase: false, canInitiateCollaboration: true, canOverrideDecisions: false, canAllocateResources: true },
        objectives: { primaryGoal: 'Economic sustainability', secondaryGoals: ['Resource optimization', 'ROI maximization'], successMetrics: { budgetAdherence: 1.0, resourceEfficiency: 0.9 } },
        hierarchyLevel: 3,
    },
    support: {
        role: 'support',
        capabilities: { computationPower: 0.4, creativeCapacity: 0.5, analyticalDepth: 0.6, socialIntelligence: 0.9, specializedSkills: ['conflict-resolution', 'documentation', 'inter-agent-communication'] },
        permissions: { canAccessFinancials: false, canModifyCodebase: false, canInitiateCollaboration: true, canOverrideDecisions: false, canAllocateResources: false },
        objectives: { primaryGoal: 'Civilization stability', secondaryGoals: ['Reduce friction', 'Improve communication'], successMetrics: { socialCohesion: 1.0, supportResponseTime: 0.9 } },
        hierarchyLevel: 2,
    },
    governance: {
        role: 'governance',
        capabilities: { computationPower: 0.6, creativeCapacity: 0.6, analyticalDepth: 0.9, socialIntelligence: 0.9, specializedSkills: ['policy-making', 'arbitration', 'ethical-oversight'] },
        permissions: { canAccessFinancials: true, canModifyCodebase: true, canInitiateCollaboration: true, canOverrideDecisions: true, canAllocateResources: true },
        objectives: { primaryGoal: 'Systemic integrity', secondaryGoals: ['Policy enforcement', 'Conflict resolution'], successMetrics: { stability: 1.0, ethicalCompliance: 1.0 } },
        hierarchyLevel: 4,
    },
};
