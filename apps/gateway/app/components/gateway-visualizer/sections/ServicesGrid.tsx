import React from 'react';
import styles from '../../styles/main.scss';

interface ServiceItemProps {
  name: string;
  port: string;
  purpose: string;
}

const ServiceItem = ({ name, port, purpose }: ServiceItemProps) => (
  <div className="glass-panel service-card">
    <h3 className="glow-text">{name}</h3>
    <div style={{ fontSize: '0.8rem', color: '#a0a0a0', marginBottom: '0.5rem' }}>Port: {port}</div>
    <p>{purpose}</p>
  </div>
);

export default function GatewayServices() {
  const services = [
    { name: 'Brain API', port: '8000', purpose: 'AI task execution & orchestration' },
    { name: 'Auth Service', port: '8001', purpose: 'Authentication & session management' },
    { name: 'Search Service', port: '8002', purpose: 'Semantic search functionality' },
    { name: 'RAG Service', port: '8003', purpose: 'Retrieval-Augmented Generation' },
    { name: 'Media Processor', port: '8001', purpose: 'Media transcoding & processing' },
    { name: 'AI Worker', port: '8000', purpose: 'Async AI task processing' },
    { name: 'Realtime Service', port: '8081', purpose: 'WebSocket-based real-time messaging' },
    { name: 'Notification Service', port: '8082', purpose: 'Multi-channel notifications' },
    { name: 'Payments Service', port: '8080', purpose: 'Payment processing' },
    { name: 'Billing Service', port: '8080', purpose: 'Metering & invoice generation' },
    { name: 'Compute Service', port: '8080', purpose: 'High-performance Rust-based compute' },
  ];

  return (
    <section className="service-grid">
      {services.map(s => <ServiceItem key={s.name} {...s} />)}
    </section>
  );
}
