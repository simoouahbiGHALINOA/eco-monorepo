use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};
use std::collections::HashMap;

#[derive(Serialize, Deserialize)]
pub struct VectorRecord {
    pub id: String,
    pub vector: Vec<f32>,
    pub metadata: HashMap<String, String>,
}

#[derive(Serialize, Deserialize)]
pub struct SearchResult {
    pub id: String,
    pub score: f32,
}

#[wasm_bindgen]
pub struct VectorEngine {
    records: Vec<VectorRecord>,
    dimension: usize,
}

#[wasm_bindgen]
impl VectorEngine {
    #[wasm_bindgen(constructor)]
    pub fn new(dimension: usize) -> Self {
        Self {
            records: Vec::new(),
            dimension,
        }
    }

    pub fn add_vector(&mut self, id: String, vector: Vec<f32>, metadata_json: String) -> Result<(), JsValue> {
        if vector.len() != self.dimension {
            return Err(JsValue::from_str("Vector dimension mismatch"));
        }

        let metadata: HashMap<String, String> = serde_json::from_str(&metadata_json)
            .map_err(|_| JsValue::from_str("Invalid metadata JSON"))?;

        self.records.push(VectorRecord {
            id,
            vector,
            metadata,
        });
        Ok(())
    }

    pub fn search(&self, query_vector: Vec<f32>, top_k: usize) -> Result<JsValue, JsValue> {
        if query_vector.len() != self.dimension {
            return Err(JsValue::from_str("Query vector dimension mismatch"));
        }

        let mut results: Vec<SearchResult> = self.records
            .iter()
            .map(|record| {
                let score = self.cosine_similarity(&query_vector, &record.vector);
                SearchResult {
                    id: record.id.clone(),
                    score,
                }
            })
            .collect();

        // Sort by descending score
        results.sort_by(|a, b| b.score.partial_cmp(&a.score).unwrap_or(std::cmp::Ordering::Equal));

        let top_results = results.into_iter().take(top_k).collect::<Vec<_>>();
        Ok(serde_wasm_bindgen::to_value(&top_results)?)
    }

    fn cosine_similarity(&self, v1: &[f32], v2: &[f32]) -> f32 {
        let dot_product: f32 = v1.iter().zip(v2.iter()).map(|(a, b)| a * b).sum();
        let magnitude1: f32 = v1.iter().map(|x| x * x).sum::<f32>().sqrt();
        let magnitude2: f32 = v2.iter().map(|x| x * x).sum::<f32>().sqrt();
        
        if magnitude1 == 0.0 || magnitude2 == 0.0 {
            return 0.0;
        }
        dot_product / (magnitude1 * magnitude2)
    }

    pub fn clear(&mut self) {
        self.records.clear();
    }

    pub fn count(&self) -> usize {
        self.records.len()
    }
}
