import { GraphEngine } from './index.js';
import { Node, Edge } from './types.js';

function testGraph() {
  console.log("Starting Knowledge Graph Tests...");
  const engine = new GraphEngine();

  const node1: Node = { id: '1', label: 'Person', properties: { name: 'Alice' }, timestamp: Date.now() };
  const node2: Node = { id: '2', label: 'Person', properties: { name: 'Bob' }, timestamp: Date.now() };
  const node3: Node = { id: '3', label: 'Concept', properties: { name: 'AI' }, timestamp: Date.now() };

  engine.addNode(node1);
  engine.addNode(node2);
  engine.addNode(node3);

  const edge1: Edge = { id: 'e1', sourceId: '1', targetId: '2', relationType: 'KNOWS', weight: 1.0, properties: {} };
  const edge2: Edge = { id: 'e2', sourceId: '2', targetId: '3', relationType: 'INTERESTED_IN', weight: 0.8, properties: {} };

  engine.addEdge(edge1);
  engine.addEdge(edge2);

  console.log("Testing findNodes...");
  const found = engine.findNodes({ label: 'Person' });
  console.log(`Found ${found.length} persons (expected 2)`);

  console.log("Testing traverse (depth 1)...");
  const traversal1 = engine.traverse('1', 'KNOWS', 1);
  console.log(`Traversed from Alice: found ${traversal1.nodes.length} nodes, ${traversal1.edges.length} edges`);

  console.log("Testing traverse (depth 2)...");
  const traversal2 = engine.traverse('1', undefined, 2);
  console.log(`Traversed from Alice (depth 2): found ${traversal2.nodes.length} nodes, ${traversal2.edges.length} edges`);

  console.log("Testing removeNode...");
  engine.removeNode('2');
  const traversal3 = engine.traverse('1', undefined, 2);
  console.log(`Traversed from Alice after removing Bob: found ${traversal3.nodes.length} nodes (expected 1)`);

  console.log("Tests completed.");
}

testGraph();
