"use client";

import { DataLoader } from "@/components/data-loader";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PinsData = {
  items: Array<{
    id: string;
    title: string;
    status: string;
    destinationUrl: string;
    pinterestPinUrl?: string | null;
  }>;
};

export default function PinsPage() {
  return (
    <>
      <PageHeader title="Pinterest Pin manager" description="Manage created Pins and confirm every Pin links to its Blogger post URL." />
      <DataLoader<PinsData> endpoint="/api/pinterest/pins">
        {(data) => (
          <Card>
            <CardHeader>
              <CardTitle>Pins</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.items.length ? data.items.map((pin) => (
                <div key={pin.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{pin.title}</p>
                    <StatusBadge status={pin.status} />
                  </div>
                  <p className="mt-2 break-all text-sm text-slate-500">{pin.destinationUrl}</p>
                </div>
              )) : <p className="text-sm text-slate-500">No Pins yet. Create one after a Blogger post is published.</p>}
            </CardContent>
          </Card>
        )}
      </DataLoader>
    </>
  );
}
