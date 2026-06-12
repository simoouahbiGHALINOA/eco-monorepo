import React from 'react';
import { mockModels } from '../lib/mock-data';
import { ModelMetadata } from '@eco/model-marketplace';
import Link from 'next/link';

export default function MarketplaceHome() {
  return (
    <div className="p-8 bg-slate-900 min-h-screen text-white">
      <header className="mb-12">
        <h1 className="text-4xl font-bold mb-2">AI Model Marketplace</h1>
        <p className="text-slate-400">Discover and deploy the best models for your agents.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockModels.map((model) => (
          <div key={model.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 hover:border-blue-500 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-semibold">{model.name}</h2>
              <span className="px-2 py-1 text-xs rounded bg-blue-900 text-blue-200 uppercase font-medium">
                {model.provider}
              </span>
            </div>
            
            <div className="space-y-2 mb-6 text-sm text-slate-400">
              <div className="flex justify-between">
                <span>Context Window</span>
                <span className="text-slate-200">{model.capabilities.contextWindow.toLocaleString()} tokens</span>
              </div>
              <div className="flex justify-between">
                <span>Category</span>
                <span className="text-slate-200 capitalize">{model.category}</span>
              </div>
              <div className="flex justify-between">
                <span>Input Price</span>
                <span className="text-slate-200">${model.pricing.inputTokenPrice}/1k</span>
              </div>
            </div>

            <Link 
              href={`/models/${model.id}`}
              className="block text-center w-full py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors"
            >
              View Details
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
