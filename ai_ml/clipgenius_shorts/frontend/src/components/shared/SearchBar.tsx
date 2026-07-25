'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { Video } from '@/types';

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Video[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    try {
      const videos = await api.videos.list();
      const filtered = videos.filter((v) =>
        v.title.toLowerCase().includes(q.toLowerCase())
      );
      setResults(filtered.slice(0, 5));
      setOpen(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 300);
  };

  const handleSelect = (video: Video) => {
    setOpen(false);
    setQuery('');
    router.push(`/shorts?video_id=${video.id}`);
  };

  return (
    <div className="hidden md:block relative" ref={ref}>
      <div className="relative">
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => query.trim() && results.length > 0 && setOpen(true)}
          placeholder="Search videos..."
          className="w-56 pl-9 pr-3 py-2 text-sm rounded-lg bg-surface/60 border border-border text-foreground placeholder:text-muted transition-all duration-200 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 focus:w-72"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-3.5 w-3.5 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
          </div>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-[#1a1a2e] border border-[rgba(255,255,255,0.1)] shadow-2xl shadow-black/50 overflow-hidden z-50">
          <div className="px-4 py-2.5 border-b border-[rgba(255,255,255,0.08)]">
            <p className="text-xs text-muted-foreground">{results.length} result{results.length !== 1 ? 's' : ''} found</p>
          </div>
          {results.map((video) => (
            <button
              key={video.id}
              onClick={() => handleSelect(video)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[rgba(255,255,255,0.04)] transition-colors text-left border-b border-[rgba(255,255,255,0.04)] last:border-0"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="23,7 16,12 23,17 23,7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground truncate">{video.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{video.status} - {video.duration_seconds}s</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {open && query.trim() && results.length === 0 && !loading && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-[#1a1a2e] border border-[rgba(255,255,255,0.1)] shadow-2xl shadow-black/50 z-50 px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground">No videos found</p>
        </div>
      )}
    </div>
  );
}
