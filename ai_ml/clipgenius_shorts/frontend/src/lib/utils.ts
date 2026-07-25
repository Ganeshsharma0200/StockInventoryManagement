/**
 * Merge class names intelligently, handling Tailwind conflicts.
 * Lightweight implementation without external deps.
 */
type ClassValue = string | number | boolean | undefined | null | Record<string, boolean>;

export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === 'string') {
      classes.push(input.trim());
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key.trim());
      }
    }
  }

  // Simple dedup: later classes win for same utility prefix
  const seen = new Map<string, string>();
  const result: string[] = [];

  for (const cls of classes.join(' ').split(/\s+/).filter(Boolean)) {
    // Extract utility prefix (e.g., "bg" from "bg-red-500", "p" from "p-4")
    const prefix = cls.replace(/^(!?)(-?)(.+?)(-[a-z0-9/.\[\]]+)*$/, '$3');
    const baseKey = cls.includes(':') ? cls.split(':').slice(0, -1).join(':') + ':' + prefix : prefix;

    // For common Tailwind conflict groups, use the last one
    const conflictPrefixes = ['p', 'px', 'py', 'pt', 'pb', 'pl', 'pr', 'm', 'mx', 'my', 'mt', 'mb', 'ml', 'mr', 'w', 'h', 'bg', 'text', 'border', 'rounded', 'font', 'leading', 'tracking', 'opacity', 'z', 'gap', 'grid-cols', 'flex', 'justify', 'items', 'self'];

    if (conflictPrefixes.includes(prefix)) {
      if (seen.has(baseKey)) {
        const idx = result.indexOf(seen.get(baseKey)!);
        if (idx !== -1) result.splice(idx, 1);
      }
      seen.set(baseKey, cls);
    }

    result.push(cls);
  }

  return result.join(' ');
}

/**
 * Format a date string to a human-readable format
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

/**
 * Format seconds to MM:SS or HH:MM:SS
 */
export function formatDuration(seconds: number | null): string {
  if (seconds === null || seconds === undefined) return '--:--';

  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format bytes to human-readable size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${units[i]}`;
}

/**
 * Get Tailwind color classes for a given status
 */
export function getStatusColor(status: string): { bg: string; text: string; dot: string } {
  switch (status) {
    case 'completed':
    case 'SUCCESS':
      return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' };
    case 'processing':
    case 'STARTED':
    case 'uploading':
      return { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400' };
    case 'failed':
    case 'FAILURE':
      return { bg: 'bg-rose-500/10', text: 'text-rose-400', dot: 'bg-rose-400' };
    case 'PENDING':
    case 'RETRY':
      return { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400' };
    default:
      return { bg: 'bg-slate-500/10', text: 'text-slate-400', dot: 'bg-slate-400' };
  }
}

/**
 * Generate initials from a name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
