import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { TOOLS_DATA, TOOL_CATEGORIES } from '../data/toolsData';
import { ToolCard } from '../components/ToolCard';
import { AdBanner } from '../components/AdBanner';

export const ToolsDirectory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredTools = TOOLS_DATA.filter((tool) => {
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.tagline.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="font-mono text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded bg-[#FFD21F] text-[#09090B] border-2 border-[#FAFAFA] inline-block">
          Complete Directory · 28 Tools
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#FAFAFA]">
          Everything AlphaStudio Does
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Each tool works directly in your browser using your own free Gemini key, direct REST APIs, or local video processing.
        </p>

        <div className="relative max-w-xl mx-auto pt-3">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-4 top-1/2 -translate-y-1/2 mt-1.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tools (e.g. Blogger, Shorts, Alpha Blogging, AEO, Bluesky)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="nb-input w-full pl-11 pr-4 py-3 text-sm font-medium"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-lg border-2 text-xs font-mono font-bold transition-all ${
            selectedCategory === 'all'
              ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA] shadow-[3px_3px_0px_#FAFAFA]'
              : 'bg-[#121218] border-[#2B2B36] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#FAFAFA]'
          }`}
        >
          All (28)
        </button>
        {TOOL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-lg border-2 text-xs font-mono font-bold transition-all ${
              selectedCategory === cat.id
                ? 'bg-[#FFD21F] text-[#09090B] border-[#FAFAFA] shadow-[3px_3px_0px_#FAFAFA]'
                : 'bg-[#121218] border-[#2B2B36] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#FAFAFA]'
            }`}
          >
            {cat.name} ({cat.count})
          </button>
        ))}
      </div>

      {/* Tools Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="nb-card-static p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#FAFAFA]">No tools match your search</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="nb-btn-yellow text-xs px-4 py-2"
          >
            Reset Filters
          </button>
        </div>
      )}

      <AdBanner format="leaderboard" slotName="Tools Directory Slot" />
    </div>
  );
};
