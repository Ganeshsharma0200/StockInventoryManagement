'use client';

import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import Avatar from '@/components/ui/Avatar';
import Dropdown, { DropdownItem, DropdownDivider, DropdownLabel } from '@/components/ui/Dropdown';
import Logo from './Logo';
import NotificationBell from './NotificationBell';
import SearchBar from './SearchBar';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/upload': 'Upload Video',
  '/shorts': 'My Shorts',
  '/settings': 'Settings',
  '/billing': 'Billing',
};

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const user = session?.user;
  const currentTitle =
    Object.entries(pageTitles).find(([path]) => pathname.startsWith(path))?.[1] || 'ClipGenius';

  return (
    <header className="sticky top-0 z-30 h-16 glass-strong border-b border-border flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <div className="lg:hidden">
          <Logo size="sm" showText={false} />
        </div>
        <h1 className="text-lg font-semibold text-foreground">{currentTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <SearchBar />

        <NotificationBell />

        <Dropdown
          trigger={
            <Avatar
              name={user?.name || 'User'}
              src={user?.image || null}
              size="sm"
              className="cursor-pointer ring-2 ring-transparent hover:ring-primary/30 transition-all"
            />
          }
        >
          <DropdownLabel>{user?.name || 'Account'}</DropdownLabel>
          <Link href="/settings">
            <DropdownItem
              icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
            >
              Profile
            </DropdownItem>
          </Link>
          <Link href="/settings">
            <DropdownItem
              icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>}
            >
              Settings
            </DropdownItem>
          </Link>
          <DropdownDivider />
          <DropdownItem
            danger
            onClick={() => signOut({ callbackUrl: '/login' })}
            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16,17 21,12 16,7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>}
          >
            Sign Out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
