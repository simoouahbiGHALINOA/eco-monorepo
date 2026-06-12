"use client";
import React, { useState } from 'react';
import { Search, Globe, Database, Zap, Info } from 'lucide-react';
import { DefaultSemanticIndexingService } from '@eco/search-index';

const searchService = new DefaultSemanticIndexingService();

// Seed some data for the demo
(async () => {
  await searchService.indexContent({
    id: '1',
    content: 'The ECO ecosystem is a decentralized intelligence network.',
    url: 'https://eco.ai/about',
    source: 'web',
    metadata: { title: 'About ECO' }
  });
  await searchService.indexContent({
    id: '2',
    content: 'Semantic indexing allows for conceptual retrieval of information.',
    url: 'https://eco.ai/docs/indexing',
    source: 'web',
    metadata: { title: 'Semantic Indexing Guide' }
  });
  await searchService.indexContent({
    id: '3',
    content: 'Internal memory graph stores agent interactions and state.',
    source: 'ecosystem',
    metadata: { title: 'System Architecture' }
  });
})();

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await searchService.search({ text: query });
      setResults(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">ECO Semantic Search</h1>
          <p className="text-slate-600">Explore the ecosystem using hybrid semantic retrieval</p>
        </div>

        <form onSubmit={handleSearch} className="relative mb-12">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for concepts, documents, or system state..."
            className="w-full p-4 pl-12 pr-4 rounded-2xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
          <Search className="absolute left-4 top-4 text-slate-400" size={20} />
          <button 
            type="submit" 
            className="absolute right-3 top-2.5 bg-blue-600 text-white px-4 py-1.5 rounded-xl hover:bg-blue-700 transition-colors"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        <div className="space-y-4">
          {results.length === 0 && !loading && (
            <div className="text-center py-12 text-slate-400">
              No results found. Try searching for "ECO" or "Semantic".
            </div>
          )}

          {results.map((result) => (
            <div key={result.id} className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-slate-800">{result.title}</h3>
                <div className="flex items-center gap-2">
                  {result.source === 'external' ? (
                    <span className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                      <Globe size={12} /> External
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-blue-500 bg-blue-50 px-2 py-1 rounded-full">
                      <Database size={12} /> Internal
                    </span>
                  )}
                  <span className="text-xs font-mono text-slate-400">Score: {result.score.toFixed(3)}</span>
                </div>
              </div>
              <p className="text-slate-600 mb-4">{result.content}</p>
              {result.url && (
                <a href={result.url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                  View Source <Zap size={12} />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
