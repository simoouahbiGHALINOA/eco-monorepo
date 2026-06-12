import React from 'react';
import GatewayHero from './sections/GatewayHero';
import EcosystemConnection from './sections/EcosystemConnection';
import ServicesGrid from './sections/ServicesGrid';

export default function GatewayVisualizer() {
  return (
    <div className="perspective-container">
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
        <GatewayHero />
        <EcosystemConnection />
        <ServicesGrid />
      </div>
    </div>
  );
}
