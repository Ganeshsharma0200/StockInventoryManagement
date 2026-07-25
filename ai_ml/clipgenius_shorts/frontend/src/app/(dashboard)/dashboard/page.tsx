'use client';

import { useSession } from 'next-auth/react';
import StatsCards from './_components/StatsCards';
import RecentUploads from './_components/RecentUploads';
import QuickActions from './_components/QuickActions';

export default function DashboardPage() {
  const { data: session } = useSession();
  const userName = session?.user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          Welcome back, {userName}!
        </h2>
        <p className="text-muted-foreground mt-1">
          Here&apos;s what&apos;s happening with your content today.
        </p>
      </div>

      <StatsCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentUploads />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
