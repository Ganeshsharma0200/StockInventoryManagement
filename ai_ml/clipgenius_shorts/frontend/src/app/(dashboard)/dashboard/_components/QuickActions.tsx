import Link from 'next/link';
import Card from '@/components/ui/Card';

const actions = [
  {
    title: 'Upload New Video',
    description: 'Start generating shorts from a new video',
    href: '/upload',
    primary: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
        <polyline points="17,8 12,3 7,8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    title: 'View All Shorts',
    description: 'Browse and download your generated shorts',
    href: '/shorts',
    primary: false,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="23,7 16,12 23,17 23,7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    ),
  },
  {
    title: 'Upgrade Plan',
    description: 'Unlock more videos and premium features',
    href: '/settings',
    primary: false,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
];

export default function QuickActions() {
  return (
    <Card>
      <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
      <div className="space-y-3">
        {actions.map((action) => (
          <Link
            key={action.title}
            href={action.href}
            className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-200 group ${
              action.primary
                ? 'gradient-primary text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.01]'
                : 'bg-surface-light/40 hover:bg-surface-light/70 border border-border hover:border-border-hover'
            }`}
          >
            <div
              className={`shrink-0 p-2 rounded-lg ${
                action.primary
                  ? 'bg-white/20'
                  : 'bg-primary/10 text-primary-light'
              }`}
            >
              {action.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold ${action.primary ? 'text-white' : 'text-foreground'}`}>
                {action.title}
              </p>
              <p className={`text-xs mt-0.5 ${action.primary ? 'text-white/70' : 'text-muted-foreground'}`}>
                {action.description}
              </p>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 ${
                action.primary ? 'text-white/60' : 'text-muted'
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9,18 15,12 9,6" />
            </svg>
          </Link>
        ))}
      </div>
    </Card>
  );
}
