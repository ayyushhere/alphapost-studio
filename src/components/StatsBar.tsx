import React, { useEffect, useState } from 'react';
import { Wrench, Briefcase, FileText, Server, Shield, Zap } from 'lucide-react';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://alphapost-backend.onrender.com';

interface PublicStats {
  totalJobs: number;
  totalNotes: number;
  totalUsers: number;
  toolCount: number;
  activeSince: string;
  freeForever: boolean;
  mongoConnected: boolean;
}

export const StatsBar: React.FC = () => {
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/stats/public`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  const items = [
    {
      label: 'Free Tools',
      value: stats ? String(stats.toolCount) : '28',
      icon: Wrench,
      accent: '#FFD21F',
    },
    {
      label: 'Jobs Logged',
      value: stats ? String(stats.totalJobs) : '—',
      icon: Briefcase,
      accent: '#FF5E3A',
    },
    {
      label: 'Notes Saved',
      value: stats ? String(stats.totalNotes) : '—',
      icon: FileText,
      accent: '#22D3EE',
    },
    {
      label: 'Backend',
      value: stats ? (stats.mongoConnected ? 'Atlas Live' : 'In-Memory') : 'Loading',
      icon: Server,
      accent: '#4ADE80',
    },
    {
      label: 'Registered Users',
      value: stats ? (stats.totalUsers > 0 ? String(stats.totalUsers) : 'Early Access') : '—',
      icon: Shield,
      accent: '#A78BFA',
    },
    {
      label: 'API Cost',
      value: '$0 / mo',
      icon: Zap,
      accent: '#FAFAFA',
    },
  ];

  return (
    <div className="w-full bg-[#121218] border-y-2 border-[#2B2B36] py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {items.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-start lg:items-center lg:text-center border-l-2 lg:border-l-0 border-[#2B2B36] pl-3 lg:pl-0"
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Icon className="w-4 h-4 shrink-0" style={{ color: stat.accent }} />
                  <span className="font-display text-xl sm:text-2xl font-extrabold text-[#FAFAFA]">
                    {stat.value}
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                  {stat.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
