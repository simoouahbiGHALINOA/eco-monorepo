"use client";
import React, { useState, useEffect } from 'react';
import { Search, Layers, Activity, Map as MapIcon, Navigation } from 'lucide-react';
import { SpatialIntelligenceLayer } from '@eco/spatial-intelligence';

// Mock Spatial Intelligence Layer for Frontend
const spatialLayer = new SpatialIntelligenceLayer();

// Seed some mock data
const mockEntities = [
  { id: 'twin-1', type: 'agent', position: { x: 100, y: 100 }, metadata: { name: 'Agent Alpha' } },
  { id: 'twin-2', type: 'infrastructure', position: { x: 200, y: 150 }, metadata: { name: 'Power Grid A' } },
  { id: 'twin-3', type: 'resource', position: { x: 150, y: 300 }, metadata: { name: 'Water Reservoir' } },
  { id: 'twin-4', type: 'agent', position: { x: 400, y: 400 }, metadata: { name: 'Agent Beta' } },
];

mockEntities.forEach(e => {
  spatialLayer.index.updateEntity(e);
  spatialLayer.heatmap.recordActivity(e.position, 5);
});

export default function MapsPage() {
  const [zoom, setZoom] = useState(1);
  const [activeLayer, setActiveLayer] = useState('all');
  const [queryRadius, setQueryRadius] = useState(100);
  const [queryCenter, setQueryCenter] = useState({ x: 200, y: 200 });
  const [results, setResults] = useState<any[]>([]);

  const runQuery = () => {
    const found = spatialLayer.getEntitiesInRadius(queryCenter, queryRadius);
    setResults(found);
  };

  return (
    <div className="flex h-screen w-full bg-slate-900 text-white overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 bg-slate-800 border-r border-slate-700 p-4 flex flex-col gap-6">
        <div className="flex items-center gap-2 mb-4">
          <MapIcon className="text-blue-400" />
          <h1 className="text-xl font-bold">ECO Maps</h1>
        </div>

        {/* Layer Control */}
        <section>
          <h2 className="text-sm font-semibold text-slate-400 uppercase mb-3 flex items-center gap-2">
            <Layers size={16} /> Layers
          </h2>
          <div className="flex flex-col gap-2">
            {['all', 'agent', 'infrastructure', 'resource'].map(layer => (
              <button 
                key={layer}
                onClick={() => setActiveLayer(layer)}
                className={`px-3 py-2 rounded-md text-left capitalize transition ${
                  activeLayer === layer ? 'bg-blue-600 text-white' : 'bg-slate-700 hover:bg-slate-600'
                }`}
              >
                {layer}
              </button>
            ))}
          </div>
        </section>

        {/* Spatial Query Panel */}
        <section>
          <h2 className="text-sm font-semibold text-slate-400 uppercase mb-3 flex items-center gap-2">
            <Search size={16} /> Spatial Query
          </h2>
          <div className="space-y-4 bg-slate-700 p-3 rounded-lg">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs block mb-1">X Coord</label>
                <input 
                  type="number" 
                  placeholder="Enter X coordinate"
                  value={queryCenter.x} 
                  onChange={e => setQueryCenter({...queryCenter, x: +e.target.value})}
                  className="w-full bg-slate-800 p-1 rounded border border-slate-600 text-sm"
                />
              </div>
              <div>
                <label className="text-xs block mb-1">Y Coord</label>
                <input 
                  type="number" 
                  placeholder="Enter Y coordinate"
                  value={queryCenter.y} 
                  onChange={e => setQueryCenter({...queryCenter, y: +e.target.value})}
                  className="w-full bg-slate-800 p-1 rounded border border-slate-600 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs block mb-1">Radius: {queryRadius}px</label>
              <input 
                type="range" 
                title="Search Radius"
                min="10" max="500" 
                value={queryRadius} 
                onChange={e => setQueryRadius(+e.target.value)}
                className="w-full"
              />
            </div>
            <button 
              onClick={runQuery}
              className="w-full py-2 bg-blue-500 hover:bg-blue-400 rounded font-medium transition"
            >
              Execute Query
            </button>
          </div>
        </section>

        {/* Results */}
        <section className="flex-1 overflow-y-auto">
          <h2 className="text-sm font-semibold text-slate-400 uppercase mb-3">Results</h2>
          <div className="space-y-2">
            {results.length === 0 && <p className="text-slate-500 text-xs italic">No entities found in range.</p>}
            {results.map(res => (
              <div key={res.id} className="p-2 bg-slate-700 rounded text-xs border-l-2 border-blue-400">
                <div className="font-bold">{res.metadata?.name || res.id}</div>
                <div className="text-slate-400">Type: {res.type}</div>
                <div className="text-slate-400">Pos: {res.position.x}, {res.position.y}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Map Canvas Area */}
      <div className="flex-1 relative bg-slate-950 overflow-hidden cursor-move">
        {/* Grid Background */}
        <div 
          className="absolute inset-0" 
          style={{ 
            backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)', 
            backgroundSize: `${50 * zoom}px ${50 * zoom}px`,
            backgroundPosition: `${-queryCenter.x * (1-zoom)}px ${-queryCenter.y * (1-zoom)}px`
          }} 
        />

        {/* Entities Layer */}
        <div className="absolute inset-0 pointer-events-none">
          {mockEntities.filter(e => activeLayer === 'all' || e.type === activeLayer).map(e => (
            <div 
              key={e.id}
              className={`absolute w-4 h-4 rounded-full border-2 transition-all duration-500 ${
                e.type === 'agent' ? 'bg-blue-400 border-blue-200' : 
                e.type === 'infrastructure' ? 'bg-green-400 border-green-200' : 'bg-yellow-400 border-yellow-200'
              }`}
              style={{ 
                left: e.position.x * zoom, 
                top: e.position.y * zoom,
                transform: 'translate(-50%, -50%)'
              }}
              title={e.metadata?.name}
            />
          ))}
        </div>

        {/* Heatmap Layer */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
          {spatialLayer.getActiveHeatmap().map((cell, i) => (
            <div 
              key={i}
              className="absolute rounded-full bg-orange-500 blur-xl"
              style={{ 
                left: cell.x * zoom, 
                top: cell.y * zoom,
                width: 40 * zoom,
                height: 40 * zoom,
                opacity: Math.min(cell.intensity / 10, 1),
                transform: 'translate(-50%, -50%)'
              }}
            />
          ))}
        </div>

        {/* Query Radius Visualization */}
        <div 
          className="absolute border-2 border-blue-400 border-dashed rounded-full pointer-events-none"
          style={{ 
            left: queryCenter.x * zoom, 
            top: queryCenter.y * zoom,
            width: queryRadius * 2 * zoom,
            height: queryRadius * 2 * zoom,
            transform: 'translate(-50%, -50%)'
          }}
        />

        {/* Map Controls */}
        <div className="absolute bottom-8 right-8 flex flex-col gap-2">
          <button 
            onClick={() => setZoom(z => Math.min(z + 0.1, 3))}
            className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 border border-slate-600"
          >
            Zoom In (+)
          </button>
          <button 
            onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))}
            className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 border border-slate-600"
          >
            Zoom Out (-)
          </button>
          <button 
            className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 border border-slate-600 flex items-center gap-2"
          >
            <Navigation size={16} /> Recenter
          </button>
        </div>

        {/* Status Overlay */}
        <div className="absolute top-8 left-8 bg-slate-900/80 backdrop-blur p-3 rounded-lg border border-slate-700 flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Digital Twin Sync: Active</span>
          </div>
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-orange-400" />
            <span>Spatial Index: 4 Entities</span>
          </div>
        </div>
      </div>
    </div>
  );
}
