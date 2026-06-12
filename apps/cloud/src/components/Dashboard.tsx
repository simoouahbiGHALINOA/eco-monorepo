import React from 'react';
import { Activity, Cpu, HardDrive, Layers, Play, Trash2 } from 'lucide-react';

export const ResourceCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-4">
    <div className={`p-2 rounded-lg ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <div>
      <p className="text-xs text-slate-400 uppercase font-semibold">{label}</p>
      <p className="text-xl font-bold text-white">{value}</p>
    </div>
  </div>
);

export const DeploymentRow = ({ deployment, onRemove }: any) => (
  <div className="p-4 bg-slate-800/50 border border-slate-700 rounded-lg flex items-center justify-between mb-2">
    <div>
      <h3 className="text-white font-medium">{deployment.name}</h3>
      <div className="flex gap-2 mt-1">
        {deployment.roles.map((role: string) => (
          <span key={role} className="text-[10px] px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-full border border-indigo-500/30">
            {role}
          </span>
        ))}
      </div>
    </div>
    <div className="flex items-center gap-4">
      <span className={`text-xs px-2 py-1 rounded-full ${
        deployment.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
      }`}>
        {deployment.status}
      </span>
      <button onClick={() => onRemove(deployment.id)} className="p-2 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-colors" title="Remove Deployment">
        <Trash2 size={16} />
      </button>
    </div>
  </div>
);
