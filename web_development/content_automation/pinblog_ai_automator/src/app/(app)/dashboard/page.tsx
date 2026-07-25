"use client";

import Link from "next/link";
import { DataLoader } from "@/components/data-loader";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DashboardData = {
  stats: { projects: number; activeOrders: number; posts: number; pins: number; failedJobs: number };
  recentJobs: Array<{ id: string; status: string; currentStep?: string | null; post?: { title: string } | null }>;
};

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Monitor setup, daily automation, published posts, Pinterest Pins, and failures."
        action={<Button asChild><Link href="/projects/new">Create project</Link></Button>}
      />
      <DataLoader<DashboardData> endpoint="/api/dashboard/stats">
        {(data) => (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                ["Projects", data.stats.projects],
                ["Active orders", data.stats.activeOrders],
                ["Blogger posts", data.stats.posts],
                ["Pinterest Pins", data.stats.pins],
                ["Failed jobs", data.stats.failedJobs]
              ].map(([label, value]) => (
                <Card key={label}>
                  <CardContent className="p-5">
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
              <Card>
                <CardHeader>
                  <CardTitle>Recent publishing jobs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.recentJobs.length ? data.recentJobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                      <div>
                        <p className="font-medium text-slate-900">{job.post?.title ?? job.currentStep ?? "Automation job"}</p>
                        <p className="text-xs text-slate-500">{job.id}</p>
                      </div>
                      <StatusBadge status={job.status} />
                    </div>
                  )) : <p className="text-sm text-slate-500">No jobs yet. Create an automation order to start.</p>}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Setup checklist</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-600">
                  <p>1. Create project</p>
                  <p>2. Connect Gemini API</p>
                  <p>3. Connect Blogger</p>
                  <p>4. Connect Pinterest and select board</p>
                  <p>5. Create automation order</p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </DataLoader>
    </>
  );
}
