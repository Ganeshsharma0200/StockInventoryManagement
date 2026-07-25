"use client";

import { DataLoader } from "@/components/data-loader";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";

type AnalyticsData = {
  summary: {
    publishedPosts: number;
    createdPins: number;
    failedJobs: number;
    bloggerPageViews: number;
    pinterestClicks: number;
  };
};

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader title="Analytics dashboard" description="Track published posts, created Pins, and manual traffic snapshots." />
      <DataLoader<AnalyticsData> endpoint="/api/analytics/summary">
        {(data) => (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(data.summary).map(([key, value]) => (
              <Card key={key}>
                <CardContent>
                  <p className="text-sm capitalize text-slate-500">{key.replace(/([A-Z])/g, " $1")}</p>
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
