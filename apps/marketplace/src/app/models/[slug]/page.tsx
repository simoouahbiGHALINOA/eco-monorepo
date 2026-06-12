import React from 'react';
import { mockModels } from '../../../lib/mock-data';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default function ModelDetail({ params }: { params: { slug: string } }) {
  const model = mockModels.find(m => m.id === params.slug);

  if (!model) return notFound();

  return (
    <div className="p-8 bg-slate-900 min-h-screen text-white">
      <Link href="/" className="text-blue-400 hover:text-blue-300 mb-8 inline-block">
        ← Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <h1 className="text-5xl font-bold mb-4">{model.name}</h1>
          <div className="flex gap-3 mb-8">
            <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-sm">
              {model.provider}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-sm">
              v{model.version}
            </span>
            <span className="px-3 py-1 rounded-full bg-green-900/30 text-green-400 border border-green-800 text-sm">
              {model.status}
            </span>
          </div>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6">Capabilities</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">Context Window</div>
                <div className="text-xl font-medium">{model.capabilities.contextWindow.toLocaleString()} tokens</div>
              </div>
              <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">Max Output</div>
                <div className="text-xl font-medium">{model.capabilities.maxOutputTokens.toLocaleString()} tokens</div>
              </div>
              <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">Vision Support</div>
                <div className="text-xl font-medium">{model.capabilities.supportsVision ? 'Yes' : 'No'}</div>
              </div>
              <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">Tool Use</div>
                <div className="text-xl font-medium">{model.capabilities.supportsTools ? 'Yes' : 'No'}</div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-6">Benchmarks</h2>
            <div className="overflow-hidden rounded-xl border border-slate-700">
              <table className="w-full text-left bg-slate-800">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="p-4 text-slate-400 font-medium">Metric</th>
                    <th className="p-4 text-slate-400 font-medium">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(model.benchmarks).map(([metric, score]) => (
                    <tr key={metric} className="border-b border-slate-700 last:border-0">
                      <td className="p-4 font-medium">{metric}</td>
                      <td className="p-4 text-blue-400">{score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700">
            <h3 className="text-xl font-semibold mb-4">Pricing</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Input Tokens</span>
                <span className="font-mono">${model.pricing.inputTokenPrice}/1k</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Output Tokens</span>
                <span className="font-mono">${model.pricing.outputTokenPrice}/1k</span>
              </div>
              <div className="pt-4 border-t border-slate-700 flex justify-between items-center">
                <span className="font-semibold">Estimated Cost</span>
                <span className="text-blue-400 font-bold">Pay-as-you-go</span>
              </div>
            </div>
            <button className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-colors">
              Deploy Model
            </button>
          </div>

          <div className="p-6 bg-slate-800 rounded-2xl border border-slate-700">
            <h3 className="text-xl font-semibold mb-4">Quick Stats</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Reliability</span>
                <span className="text-green-400">99.9%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Avg Latency</span>
                <span>1.2s / token</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
