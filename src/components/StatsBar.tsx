import React from 'react';
import { Users, FileText, Send, Video, MessageSquare, Globe } from 'lucide-react';

export const StatsBar: React.FC = () => {
  const stats = [
    { label: 'Members', value: '19,700+', icon: Users, accent: '#FFD21F' },
    { label: 'Articles published', value: '335,475+', icon: FileText, accent: '#FF5E3A' },
    { label: 'Posts sent', value: '403,434+', icon: Send, accent: '#22D3EE' },
    { label: 'Videos made', value: '39,149+', icon: Video, accent: '#A78BFA' },
    { label: 'Community posts', value: '1,110+', icon: MessageSquare, accent: '#4ADE80' },
    { label: 'Countries', value: '156', icon: Globe, accent: '#FAFAFA' },
  ];

  return (
    <div className="w-full bg-[#121218] border-y-2 border-[#2B2B36] py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {stats.map((stat, idx) => {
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
