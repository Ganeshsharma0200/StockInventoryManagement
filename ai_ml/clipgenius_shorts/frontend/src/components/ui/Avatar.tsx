import { type HTMLAttributes } from 'react';
import { cn, getInitials } from '@/lib/utils';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  name: string;
  size?: AvatarSize;
  showStatus?: boolean;
  status?: 'online' | 'offline' | 'busy';
}

const sizeStyles: Record<AvatarSize, string> = {
  sm: 'h-7 w-7 text-[10px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-14 w-14 text-base',
};

const statusDotSize: Record<AvatarSize, string> = {
  sm: 'h-2 w-2 border',
  md: 'h-2.5 w-2.5 border-[1.5px]',
  lg: 'h-3 w-3 border-2',
  xl: 'h-3.5 w-3.5 border-2',
};

const statusColors: Record<string, string> = {
  online: 'bg-emerald-400',
  offline: 'bg-slate-500',
  busy: 'bg-rose-400',
};

export default function Avatar({
  src,
  name,
  size = 'md',
  showStatus = false,
  status = 'online',
  className,
  ...props
}: AvatarProps) {
  const initials = getInitials(name);

  return (
    <div className={cn('relative inline-flex shrink-0', className)} {...props}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn(
            'rounded-full object-cover ring-2 ring-border',
            sizeStyles[size]
          )}
        />
      ) : (
        <div
          className={cn(
            'rounded-full gradient-accent flex items-center justify-center font-semibold text-white ring-2 ring-border',
            sizeStyles[size]
          )}
        >
          {initials}
        </div>
      )}
      {showStatus && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-background',
            statusDotSize[size],
            statusColors[status]
          )}
        />
      )}
    </div>
  );
}
