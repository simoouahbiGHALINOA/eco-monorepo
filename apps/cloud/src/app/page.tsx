"use client";
import React, { useState, useEffect } from 'react';
import { getDeployments, createDeployment } from '@/lib/api';
import { ResourceCard, DeploymentRow } from '@/components/Dashboard';
import { Plus, LayoutGrid, Activity as ActivityIcon, Cpu, Layers, HardDrive } from 'lucide-react';

export default function CloudDashboard() {
  const [deployments, setDeployments] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadDeployments();
  }, []);

  async function loadDeployments() {
    const data = await getDeployments();
    setDeployments(data);
  }

  async function handleCreate() {
    setIsCreating(true);
    await createDeployment({
      name: `Cluster-${deployments.length + 1}`,
      roles: ['reasoning-agent', 'memory-manager'],
      quotas: { cpu: 2, gpu: 1, memory: 4096 }
    });
    await loadDeployments();
    setIsCreating(false);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <header className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <LayoutGrid className="text-indigo-500" />
            Developer Cloud
          </h1>
          <p className="text-slate-400 mt-1">Manage your agent orchestration and compute resources</p>
        </div>
        <button 
          onClick={handleCreate}
          disabled={isCreating}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-50"
        >
          <Plus size={18} />
          {isCreating ? 'Deploying...' : 'New Deployment'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ActivityIcon size={20} className="text-indigo-400" />
              Active Deployments
            </h2>
            <div className="space-y-2">
              {deployments.length === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-slate-800 rounded-xl text-slate-500">
                  No active agent clusters. Start by creating a new deployment.
                </div>
              ) : (
                deployments.map(dep => (
                  <DeploymentRow key={dep.id} deployment={dep} onRemove={() => {}} />
                ))
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section>
            <h2 className="text-lg font-semibold mb-4">Global Resource Usage</h2>
            <div className="grid grid-cols-1 gap-4">
              <ResourceCard label="Total CPU" value="12.4 vCPU" icon={Cpu} color="bg-blue-500" />
              <ResourceCard label="Total GPU" value="2.0 TFLOPS" icon={Layers} color="bg-purple-500" />
              <ResourceCard label="Memory" value="32.5 GB" icon={HardDrive} color="bg-emerald-500" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
