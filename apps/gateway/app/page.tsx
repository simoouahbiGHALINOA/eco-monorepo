import React from 'react';
import '../app/styles/main.scss';
import GatewayVisualizer from '../app/components/gateway-visualizer';

export default function Page() {
  return (
    <main className="perspective-container">
      <GatewayVisualizer />
    </main>
  );
}
