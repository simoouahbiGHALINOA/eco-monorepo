import React from 'react';
import { Award, ShieldCheck } from 'lucide-react';

export default function Certifications() {
  const certs = [
    { id: 'cert1', name: 'Master of Reasoning', date: '2023-10-12', issuer: 'ECO Core' },
    { id: 'cert2', name: 'Memory Architect', date: '2023-11-05', issuer: 'ECO Core' },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Certifications</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {certs.map(cert => (
          <div key={cert.id} className="p-6 bg-white rounded-xl shadow-sm border border-slate-200 flex items-center gap-6">
            <div className="p-4 bg-amber-50 rounded-full text-amber-600">
              <Award size={40} />
            </div>
            <div>
              <h3 className="text-xl font-bold">{cert.name}</h3>
              <p className="text-slate-500">Issued on {cert.date} by {cert.issuer}</p>
              <div className="mt-3 flex items-center gap-2 text-green-600 text-sm font-medium">
                <ShieldCheck size={16} /> Verified Credential
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
