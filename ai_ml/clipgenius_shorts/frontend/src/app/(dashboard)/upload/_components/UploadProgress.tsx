'use client';

import { formatFileSize } from '@/lib/utils';
import Card from '@/components/ui/Card';
import Progress from '@/components/ui/Progress';
import Badge from '@/components/ui/Badge';

type UploadStatus = 'uploading' | 'processing' | 'completed' | 'failed';

interface UploadProgressProps {
  file: File;
  progress: number;
  status: UploadStatus;
  speed?: string;
  onCancel: () => void;
}

const statusConfig: Record<UploadStatus, { label: string; variant: 'warning' | 'success' | 'error' | 'info'; icon: React.ReactNode }> = {
  uploading: {
    label: 'Uploading',
    variant: 'warning',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12a9 9 0 11-6.219-8.56" />
      </svg>
    ),
  },
  processing: {
    label: 'Processing with AI',
    variant: 'info',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  completed: {
    label: 'Complete',
    variant: 'success',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <polyline points="20,6 9,17 4,12" />
      </svg>
    ),
  },
  failed: {
    label: 'Failed',
    variant: 'error',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
  },
};

export default function UploadProgress({
  file,
  progress,
  status,
  speed = '12.5 MB/s',
  onCancel,
}: UploadProgressProps) {
  const config = statusConfig[status];

  return (
    <Card className="animate-slide-up">
      <div className="flex items-start gap-4">
        {/* File icon */}
        <div className="shrink-0 p-3 rounded-xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-primary-light">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="23,7 16,12 23,17 23,7" />
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
          </svg>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
              <p className="text-xs text-muted mt-0.5">{formatFileSize(file.size)}</p>
            </div>
            <Badge variant={config.variant} dot pulse={status === 'uploading' || status === 'processing'}>
              {config.label}
            </Badge>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <Progress
              value={status === 'completed' ? 100 : progress}
              showLabel
              animated={status === 'uploading' || status === 'processing'}
            />
          </div>

          {/* Bottom row */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-3 text-xs text-muted">
              {status === 'uploading' && (
                <>
                  <span>{speed}</span>
                  <span>•</span>
                  <span>{Math.ceil(((100 - progress) / 100) * (file.size / (12.5 * 1024 * 1024)))}s remaining</span>
                </>
              )}
              {status === 'processing' && (
                <span className="flex items-center gap-1.5">
                  {config.icon}
                  Analyzing video with AI...
                </span>
              )}
              {status === 'completed' && (
                <span className="text-emerald-400 flex items-center gap-1.5">
                  {config.icon}
                  Shorts are ready!
                </span>
              )}
            </div>

            {(status === 'uploading' || status === 'processing') && (
              <button
                onClick={onCancel}
                className="text-xs text-muted hover:text-error-light transition-colors font-medium"
              >
                Cancel
              </button>
            )}

            {status === 'completed' && (
              <button className="text-xs text-primary-light hover:text-primary font-medium transition-colors">
                View Shorts →
              </button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
