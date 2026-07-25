"use client";

import { DataLoader } from "@/components/data-loader";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";

type AdminData = {
  stats: { users: number; projects: number; orders: number; jobs: number; failed: number };
};

export default function AdminPage() {
  return (
    <>
      <PageHeader title="Admin dashboard" description="Monitor users, active projects, automation orders, jobs, and failures." />
      <DataLoader<AdminData> endpoint="/api/admin/stats">
        {(data) => (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(data.stats).map(([key, value]) => (
              <Card key={key}>
                <CardContent>
                  <p className="text-sm capitalize text-slate-500">{key}</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DataLoader>
    </>
  );
}
