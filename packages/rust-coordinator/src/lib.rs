use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};

#[derive(Serialize, Deserialize)]
pub struct AgentCapability {
    pub id: String,
    pub specialties: Vec<String>,
    pub actions: Vec<String>,
    pub reputation: f64,
}

#[derive(Serialize, Deserialize)]
pub struct TaskNode {
    pub id: String,
    pub action: String,
    pub dependencies: Vec<String>,
}

#[derive(Serialize, Deserialize)]
pub struct CoordinationInput {
    pub tasks: Vec<TaskNode>,
    pub agents: Vec<AgentCapability>,
    pub collaboration_scores: HashMap<String, HashMap<String, f64>>,
}

#[derive(Serialize, Deserialize)]
pub struct CoalitionAssignment {
    pub agent_id: String,
    pub assigned_tasks: Vec<String>,
}

#[wasm_bindgen]
pub fn optimize_coalition(input_val: JsValue) -> Result<JsValue, JsValue> {
    let input: CoordinationInput = serde_wasm_bindgen::from_value(input_val)?;
    
    let mut assignments: HashMap<String, Vec<String>> = HashMap::new();
    let mut unassigned_tasks: Vec<String> = input.tasks.iter().map(|t| t.id.clone()).collect();
    
    // Sort tasks by dependencies (simplified: use input order as execution order)
    // In a real scenario, we would perform a topological sort here.
    
    let mut agents_in_coalition: HashSet<String> = HashSet::new();

    for task_id in unassigned_tasks {
        let task = input.tasks.iter().find(|t| t.id == task_id).unwrap();
        
        let mut best_agent_id: Option<String> = None;
        let mut best_score = -1.0;

        for agent in &input.agents {
            if agent.specialties.contains(&task.action) || agent.actions.contains(&task.action) {
                let mut score = agent.reputation;
                
                // Boost score if agent is already in coalition (reduce communication overhead)
                if agents_in_coalition.contains(&agent.id) {
                    score += 1.0;
                }
                
                // Add collaboration bonuses with other coalition members
                for member_id in &agents_in_coalition {
                    if let Some(member_scores) = input.collaboration_scores.get(&agent.id) {
                        if let Some(collab_score) = member_scores.get(member_id) {
                            score += collab_score;
                        }
                    }
                }

                if score > best_score {
                    best_score = score;
                    best_agent_id = Some(agent.id.clone());
                }
            }
        }

        if let Some(agent_id) = best_agent_id {
            assignments.entry(agent_id.clone()).or_default().push(task_id.clone());
            agents_in_coalition.insert(agent_id);
        } else {
            // If no agent can do the task, we might mark it as impossible or use a fallback
            // For this implementation, we'll just skip it (or we could return an error)
        }
    }

    let result: Vec<CoalitionAssignment> = assignments
        .into_iter()
        .map(|(agent_id, assigned_tasks)| CoalitionAssignment {
            agent_id,
            assigned_tasks,
        })
        .collect();

    Ok(serde_wasm_bindgen::to_value(&result)?)
}

#[derive(Serialize, Deserialize)]
pub struct ConflictProposal {
    pub agent_id: String,
    pub proposal_value: String, // Simplified as string
    pub reputation: f64,
}

#[wasm_bindgen]
pub fn resolve_conflict(proposals_val: JsValue) -> Result<JsValue, JsValue> {
    let proposals: Vec<ConflictProposal> = serde_wasm_bindgen::from_value(proposals_val)?;
    
    if proposals.is_empty() {
        return Ok(JsValue::NULL);
    }

    // Weighted voting based on reputation
    let mut vote_counts: HashMap<String, f64> = HashMap::new();
    for p in &proposals {
        *vote_counts.entry(p.proposal_value.clone()).or_insert(0.0) += p.reputation;
    }

    let winner = vote_counts
        .into_iter()
        .max_by(|a, b| a.1.partial_cmp(&b.1).unwrap())
        .map(|(val, _)| val);

    match winner {
        Some(val) => Ok(serde_wasm_bindgen::to_value(&val)?),
        None => Ok(JsValue::NULL),
    }
}
