import React from 'react';

export default function GatewayHero() {
  return (
    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', marginBottom: '3rem' }}>
      <h1 className="glow-text" style={{ fontSize: '3rem', margin: 0 }}>ECO GATEWAY</h1>
      <p style={{ fontSize: '1.2rem', color: '#a0a0a0' }}>
        The Central Nervous System's Sensory Input. <br />
        Routing Brain • Security Boundary • Traffic Controller
      </p>
      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        <span className="glass-panel" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Edge Layer</span>
        <span className="glass-panel" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Control Plane</span>
        <span className="glass-panel" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>AI Super Core</span>
      </div>
    </div>
  );
}
