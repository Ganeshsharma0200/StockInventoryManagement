'use client';

import { useState, useMemo, useEffect } from 'react';
import ShortCard from './ShortCard';
import type { Short } from '@/types';
import { api } from '@/lib/api';

type FilterStatus = 'all' | 'processing' | 'completed' | 'failed';
type SortBy = 'date' | 'viral_score';

export default function ShortsGrid() {
  const [shorts, setShorts] = useState<Short[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sortBy, setSortBy] = useState<SortBy>('date');

  useEffect(() => {
    async function fetchShorts() {
      try {
        const data = await api.shorts.list();
        setShorts(data);
      } catch {
        // No shorts yet
      } finally {
        setLoading(false);
      }
    }
    fetchShorts();
  }, []);

  const filtered = useMemo(() => {
    let result = filter === 'all' ? shorts : shorts.filter((s) => s.status === filter);

    result = [...result].sort((a, b) => {
      if (sortBy === 'viral_score') {
        return (b.viral_score ?? 0) - (a.viral_score ?? 0);
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return result;
  }, [shorts, filter, sortBy]);

  const filterOptions: { label: string; value: FilterStatus; count: number }[] = [
    { label: 'All', value: 'all', count: shorts.length },
    { label: 'Completed', value: 'completed', count: shorts.filter((s) => s.status === 'completed').length },
    { label: 'Processing', value: 'processing', count: shorts.filter((s) => s.status === 'processing').length },
    { label: 'Failed', value: 'failed', count: shorts.filter((s) => s.status === 'failed').length },
  ];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Filter tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-light/40 border border-border">
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                filter === opt.value
                  ? 'gradient-primary text-white shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {opt.label}
              <span className={`ml-1.5 ${filter === opt.value ? 'text-white/70' : 'text-muted'}`}>
                {opt.count}
              </span>
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="text-xs bg-surface-light/60 border border-border rounded-lg px-2.5 py-1.5 text-foreground focus:outline-none focus:border-primary/50"
          >
            <option value="date">Latest</option>
            <option value="viral_score">Viral Score</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="aspect-[9/16] rounded-xl bg-surface/60 animate-pulse" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((short) => (
            <ShortCard key={short.id} short={short} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 glass rounded-2xl">
          <div className="w-16 h-16 rounded-2xl bg-surface-light flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" />
              <line x1="20" y1="4" x2="8.12" y2="15.88" /><line x1="14.47" y1="14.48" x2="20" y2="20" />
              <line x1="8.12" y1="8.12" x2="12" y2="12" />
            </svg>
          </div>
          <p className="text-sm text-muted-foreground font-medium">No shorts found</p>
          <p className="text-xs text-muted mt-1">
            {filter !== 'all' ? 'Try changing the filter' : 'Upload a video to generate shorts'}
          </p>
        </div>
      )}
    </div>
  );
}
