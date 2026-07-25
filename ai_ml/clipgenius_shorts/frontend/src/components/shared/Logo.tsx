import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { icon: 'h-6 w-6', text: 'text-lg' },
  md: { icon: 'h-8 w-8', text: 'text-xl' },
  lg: { icon: 'h-12 w-12', text: 'text-3xl' },
};

export default function Logo({ size = 'md', showText = true, className }: LogoProps) {
  const s = sizeMap[size];

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {/* Icon */}
      <div className={cn('relative', s.icon)}>
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          {/* Rounded rectangle background */}
          <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#logo-grad)" />
          {/* Play triangle */}
          <path
            d="M16 12L28 20L16 28V12Z"
            fill="white"
            opacity="0.95"
          />
          {/* Scissors cut line */}
          <path
            d="M10 20H30"
            stroke="white"
            strokeWidth="2"
            strokeDasharray="3 2"
            opacity="0.6"
          />
        </svg>
      </div>

      {/* Text */}
      {showText && (
        <span className={cn('font-bold tracking-tight gradient-text', s.text)}>
          ClipGenius
        </span>
      )}
    </div>
  );
}
