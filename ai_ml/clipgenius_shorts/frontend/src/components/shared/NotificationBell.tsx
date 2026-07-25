'use client';

import { useState, useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import type { Video } from '@/types';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [videos, setVideos] = useState<Video[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchVideos() {
      try {
        const data = await api.videos.list();
        setVideos(data.slice(0, 5));
      } catch {
        // Not logged in
      }
    }
    fetchVideos();
    const interval = setInterval(fetchVideos, 15000);
    return () => clearInterval(interval);
  }, []);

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

  const processingCount = videos.filter((v) => v.status === 'processing').length;
  const hasNotifications = processingCount > 0 || videos.some((v) => v.status === 'completed');

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface-light transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 01-3.46 0" />
        </svg>
        {processingCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-error animate-pulse" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-[#1a1a2e] border border-[rgba(255,255,255,0.1)] shadow-2xl shadow-black/50 overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-[rgba(255,255,255,0.08)]">
            <p className="text-sm font-semibold text-foreground">Notifications</p>
          </div>

          <div className="max-h-72 overflow-y-auto">
            {videos.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              videos.map((video) => (
                <div
                  key={video.id}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[rgba(255,255,255,0.04)] transition-colors border-b border-[rgba(255,255,255,0.04)] last:border-0"
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    video.status === 'completed' ? 'bg-green-400' :
                    video.status === 'processing' ? 'bg-yellow-400 animate-pulse' :
                    video.status === 'failed' ? 'bg-red-400' : 'bg-gray-400'
                  }`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-foreground truncate">{video.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {video.status === 'completed' ? 'Shorts generated successfully' :
                       video.status === 'processing' ? 'Processing video...' :
                       video.status === 'failed' ? 'Processing failed' : 'Uploading...'}
                    </p>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    video.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                    video.status === 'processing' ? 'bg-yellow-500/10 text-yellow-400' :
                    video.status === 'failed' ? 'bg-red-500/10 text-red-400' : 'bg-gray-500/10 text-gray-400'
                  }`}>
                    {video.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
