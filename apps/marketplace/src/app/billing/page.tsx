import React from 'react';
import Link from 'next/link';

export default function BillingDashboard() {
  const mockUsage = [
    { model: 'GPT-4 Turbo', tokens: '1.2M', cost: '$12.40', status: 'Paid' },
    { model: 'Claude 3 Opus', tokens: '450K', cost: '$6.75', status: 'Pending' },
    { model: 'Llama 3 70B', tokens: '10M', cost: '$20.00', status: 'Paid' },
  ];

  return (
    <div className="p-8 bg-slate-900 min-h-screen text-white">
      <Link href="/" className="text-blue-400 hover:text-blue-300 mb-8 inline-block">
        ← Back to Marketplace
      </Link>

      <header className="mb-12">
        <h1 className="text-4xl font-bold mb-2">Billing Dashboard</h1>
        <p className="text-slate-400">Manage your subscriptions and track AI compute spend.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
          <div className="text-slate-400 text-sm mb-2">Current Balance</div>
          <div className="text-3xl font-bold">$142.50</div>
        </div>
        <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
          <div className="text-slate-400 text-sm mb-2">Monthly Spend</div>
          <div className="text-3xl font-bold text-blue-400">$39.15</div>
        </div>
        <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
          <div className="text-slate-400 text-sm mb-2">Active Tier</div>
          <div className="text-3xl font-bold">Pro Plan</div>
        </div>
      </div>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-6">Usage Breakdown</h2>
        <div className="overflow-hidden rounded-xl border border-slate-700">
          <table className="w-full text-left bg-slate-800">
            <thead className="bg-slate-700/50">
              <tr>
                <th className="p-4 text-slate-300 font-medium">Model</th>
                <th className="p-4 text-slate-300 font-medium">Tokens Used</th>
                <th className="p-4 text-slate-300 font-medium">Cost</th>
                <th className="p-4 text-slate-300 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {mockUsage.map((item, i) => (
                <tr key={i} className="border-b border-slate-700 last:border-0">
                  <td className="p-4 font-medium">{item.model}</td>
                  <td className="p-4">{item.tokens}</td>
                  <td className="p-4 font-mono">{item.cost}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${item.status === 'Paid' ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-6">Subscription Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Basic', price: '$0/mo', limit: '1M tokens', color: 'slate' },
            { name: 'Pro', price: '$29/mo', limit: '100M tokens', color: 'blue' },
            { name: 'Enterprise', price: 'Custom', limit: 'Unlimited', color: 'purple' },
          ].map((tier) => (
            <div key={tier.name} className={`p-6 rounded-xl border ${tier.color === 'blue' ? 'border-blue-500 bg-blue-900/10' : 'border-slate-700 bg-slate-800'}`}>
              <h3 className="text-xl font-bold mb-2">{tier.name}</h3>
              <div className="text-2xl font-mono mb-4">{tier.price}</div>
              <div className="text-slate-400 text-sm mb-6">Includes {tier.limit} per month</div>
              <button className={`w-full py-2 rounded-lg font-bold transition-colors ${tier.color === 'blue' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-slate-700 hover:bg-slate-600'}`}>
                {tier.name === 'Pro' ? 'Current Plan' : 'Upgrade'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
