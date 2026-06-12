import React from 'react';

export default function EcosystemConnection() {
  return (
    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '3rem' }}>
      <h2 className="glow-text">Ecosystem Integration</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '1rem' }}>
        <div>
          <h4>Inbound Traffic</h4>
          <p>Connecting 21+ Frontend Apps (Web, Mobile, Dashboard, Academy, etc.)</p>
        </div>
        <div>
          <h4>Outbound Routing</h4>
          <p>Dispatching to 11+ Microservices with Identity Injection & Rate Limiting</p>
        </div>
      </div>
      <div style={{ marginTop: '2rem', padding: '1rem', borderLeft: '4px solid #00f2ff', background: 'rgba(0,242,255,0.05)' }}>
        <strong>Routing Brain Logic:</strong> Analyzes prompt complexity → Selects optimal AI model (Fast/Balanced/Deep paths).
      </div>
    </div>
  );
}
