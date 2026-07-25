import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export default function Skeleton({
  className,
  variant = 'rectangular',
  width,
  height,
  lines = 1,
}: SkeletonProps) {
  const baseStyles =
    'bg-gradient-to-r from-surface-light via-surface-hover to-surface-light bg-[length:200%_100%] animate-shimmer rounded';

  if (variant === 'text' && lines > 1) {
    return (
      <div className={cn('space-y-2', className)}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              baseStyles,
              'h-4 rounded-md',
              i === lines - 1 && 'w-3/4' // Last line is shorter
            )}
            style={{ width: i !== lines - 1 ? width : undefined, height }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'circular') {
    return (
      <div
        className={cn(baseStyles, 'rounded-full', className)}
        style={{
          width: width || '40px',
          height: height || '40px',
        }}
      />
    );
  }

  if (variant === 'card') {
    return (
      <div className={cn('rounded-xl glass p-5 space-y-4', className)}>
        <div className="flex items-center gap-3">
          <div className={cn(baseStyles, 'h-10 w-10 rounded-full')} />
          <div className="flex-1 space-y-2">
            <div className={cn(baseStyles, 'h-4 w-3/4 rounded-md')} />
            <div className={cn(baseStyles, 'h-3 w-1/2 rounded-md')} />
          </div>
        </div>
        <div className={cn(baseStyles, 'h-20 w-full rounded-lg')} />
        <div className="flex gap-2">
          <div className={cn(baseStyles, 'h-8 w-20 rounded-md')} />
          <div className={cn(baseStyles, 'h-8 w-16 rounded-md')} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(baseStyles, 'rounded-lg', className)}
      style={{ width: width || '100%', height: height || '20px' }}
    />
  );
}

/* Convenience skeleton layouts */

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3">
          <Skeleton variant="circular" width={32} height={32} />
          <div className="flex-1 space-y-1.5">
            <Skeleton height={14} width="60%" />
            <Skeleton height={10} width="40%" />
          </div>
          <Skeleton height={24} width={80} className="rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} variant="card" />
      ))}
    </div>
  );
}
