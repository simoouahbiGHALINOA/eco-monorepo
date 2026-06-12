use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};
use std::collections::{HashMap, VecDeque};
use petgraph::graph::{NodeIndex, DiGraph};
use petgraph::visit::Bfs;
use petgraph::algo::dijkstra;

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MemoryNodeRust {
    pub id: String,
    pub label: String,
    pub importance_score: f64,
    pub last_accessed: u64,
    pub decay_rate: Option<f64>,
    pub properties: HashMap<String, String>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MemoryEdgeRust {
    pub id: String,
    pub source_id: String,
    pub target_id: String,
    pub relation_type: String,
    pub weight: f64,
    pub properties: HashMap<String, String>,
}

#[wasm_bindgen]
pub struct MemoryEngine {
    graph: DiGraph<MemoryNodeRust, MemoryEdgeRust>,
    node_map: HashMap<String, NodeIndex>,
}

#[wasm_bindgen]
impl MemoryEngine {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        Self {
            graph: DiGraph::new(),
            node_map: HashMap::new(),
        }
    }

    pub fn add_node(&mut self, node_val: JsValue) {
        let node: MemoryNodeRust = serde_wasm_bindgen::from_value(node_val).unwrap();
        let id = node.id.clone();
        
        if let Some(&idx) = self.node_map.get(&id) {
            self.graph[idx] = node;
        } else {
            let idx = self.graph.add_node(node);
            self.node_map.insert(id, idx);
        }
    }

    pub fn add_edge(&mut self, edge_val: JsValue) {
        let edge: MemoryEdgeRust = serde_wasm_bindgen::from_value(edge_val).unwrap();
        
        let source_idx = *self.node_map.get(&edge.source_id).expect("Source node not found");
        let target_idx = *self.node_map.get(&edge.target_id).expect("Target node not found");
        
        // Remove existing edge if it exists to avoid duplicates
        if let Some(e) = self.graph.find_edge(source_idx, target_idx) {
            self.graph.remove_edge(e);
        }
        
        self.graph.add_edge(source_idx, target_idx, edge);
    }

    pub fn run_forgetting_cycle(&mut self, now: u64, half_life_ms: f64, threshold: f64) -> JsValue {
        let ln2 = 0.69314718056;
        let global_lambda = ln2 / half_life_ms;
        
        let mut to_remove = Vec::new();

        for node_idx in self.graph.node_indices() {
            let node = &self.graph[node_idx];
            let time_elapsed = now.saturating_sub(node.last_accessed) as f64;
            let lambda = node.decay_rate.unwrap_or(global_lambda);
            
            let decayed_score = node.importance_score * (-lambda * time_elapsed).exp();
            
            if decayed_score < threshold {
                to_remove.push((node_idx, node.id.clone()));
            }
        }

        let deleted_count = to_remove.len();
        for (idx, id) in to_remove {
            self.graph.remove_node(idx);
            self.node_map.remove(&id);
        }
        
        JsValue::from_f64(deleted_count as f64)
    }

    pub fn reinforce_node(&mut self, node_id: String, boost: f64, now: u64) -> bool {
        if let Some(&idx) = self.node_map.get(&node_id) {
            let node = &mut self.graph[idx];
            node.importance_score = (node.importance_score + boost).min(1.0);
            node.last_accessed = now;
            return true;
        }
        false
    }

    pub fn get_shortest_path(&self, start_id: String, end_id: String) -> JsValue {
        let start_idx = match self.node_map.get(&start_id) {
            Some(idx) => *idx,
            None => return JsValue::NULL,
        };
        let end_idx = match self.node_map.get(&end_id) {
            Some(idx) => *idx,
            None => return JsValue::NULL,
        };

        let res = dijkstra(&self.graph, start_idx, Some(end_idx), |e| 1.0 / e.weight().max(0.001));
        
        // Simplified path recovery for the demo
        // In a real scenario, we'd use the predecessor map from dijkstra.
        // For now, return a basic status.
        JsValue::from_str("path_found")
    }

    pub fn clear_graph(&mut self) {
        self.graph.clear();
        self.node_map.clear();
    }
}
