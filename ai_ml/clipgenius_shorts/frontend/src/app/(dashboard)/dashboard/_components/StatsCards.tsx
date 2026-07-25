'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface Stats {
  totalVideos: number;
  totalShorts: number;
  videosUsed: number;
  videosLimit: number;
  plan: string;
}

export default function StatsCards() {
  const [stats, setStats] = useState<Stats>({
    totalVideos: 0, totalShorts: 0, videosUsed: 0, videosLimit: 5, plan: 'free',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [videos, shorts, usage] = await Promise.all([
          api.videos.list().catch(() => []),
          api.shorts.list().catch(() => []),
          api.payments.usage().catch(() => ({ videos_used: 0, videos_limit: 5, plan: 'free' })),
        ]);
        setStats({
          totalVideos: videos.length,
          totalShorts: shorts.length,
          videosUsed: (usage as Record<string, number>).videos_used || 0,
          videosLimit: (usage as Record<string, number>).videos_limit || 5,
          plan: (usage as Record<string, string>).plan || 'free',
        });
      } catch {
        // Use defaults
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const cards = [
    {
      label: 'Total Videos',
      value: stats.totalVideos,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Generated Shorts',
      value: stats.totalShorts,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
          <line x1="7" y1="2" x2="7" y2="22" /><line x1="17" y1="2" x2="17" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
        </svg>
      ),
      color: 'text-success',
      bg: 'bg-success/10',
    },
    {
      label: 'Plan',
      value: stats.plan.charAt(0).toUpperCase() + stats.plan.slice(1),
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
        </svg>
      ),
      color: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      label: 'Usage',
      value: `${stats.videosUsed}/${stats.videosLimit}`,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" />
        </svg>
      ),
      color: 'text-error',
      bg: 'bg-error/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="glass rounded-xl p-5 border border-border hover:border-primary/30 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className={`text-2xl font-bold mt-1 ${loading ? 'animate-pulse text-muted' : 'text-foreground'}`}>
                {loading ? '...' : card.value}
              </p>
            </div>
            <div className={`p-3 rounded-lg ${card.bg} ${card.color}`}>
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
