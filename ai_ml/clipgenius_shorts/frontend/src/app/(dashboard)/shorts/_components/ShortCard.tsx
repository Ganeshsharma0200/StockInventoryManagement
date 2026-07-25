'use client';

import Badge from '@/components/ui/Badge';
import { formatDuration } from '@/lib/utils';
import { api } from '@/lib/api';
import type { Short } from '@/types';

interface ShortCardProps {
  short: Short & { gradientBg?: string };
}

export default function ShortCard({ short }: ShortCardProps) {
  const gradients = [
    'from-violet-600 to-indigo-700',
    'from-blue-600 to-cyan-600',
    'from-emerald-600 to-teal-600',
    'from-rose-600 to-pink-600',
    'from-amber-500 to-orange-600',
    'from-purple-600 to-fuchsia-600',
  ];

  const gradient = short.gradientBg || gradients[short.id % gradients.length];

  const handleDownload = async () => {
    try {
      const data = await api.get<{ download_url: string }>(`/shorts/${short.id}/download`);
      window.open(data.download_url, '_blank');
    } catch (err) {
      console.error('Download error:', err);
      alert('Download failed. Please try again.');
    }
  };

  return (
    <div className="group relative glass rounded-xl overflow-hidden hover:-translate-y-1 hover:glow-hover transition-all duration-300 cursor-pointer">
      {/* Thumbnail */}
      <div className={`relative aspect-[9/16] max-h-[280px] bg-gradient-to-br ${gradient} flex items-center justify-center overflow-hidden`}>
        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>

        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[11px] font-mono text-white">
          {formatDuration(short.duration_seconds)}
        </div>

        {/* Viral score */}
        {short.viral_score !== null && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[11px] font-medium text-white flex items-center gap-1">
            {short.viral_score}
          </div>
        )}

        {/* Status badge for processing */}
        {short.status === 'processing' && (
          <div className="absolute top-2 right-2">
            <Badge variant="warning" dot pulse>
              Processing
            </Badge>
          </div>
        )}

        {/* Video icon placeholder */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
          <polygon points="23,7 16,12 23,17 23,7" />
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </svg>
      </div>

      {/* Info */}
      <div className="p-3.5">
        <p className="text-sm font-medium text-foreground truncate group-hover:text-primary-light transition-colors">
          {short.title || 'Untitled Short'}
        </p>

        <div className="flex items-center justify-between mt-2.5">
          <Badge
            variant={short.status === 'completed' ? 'success' : short.status === 'failed' ? 'error' : 'warning'}
            dot
          >
            {short.status.charAt(0).toUpperCase() + short.status.slice(1)}
          </Badge>

          {/* Download button */}
          {short.status === 'completed' && (
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-light transition-colors"
              title="Download"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7,10 12,15 17,10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

