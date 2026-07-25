import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function AdsReadinessPage() {
  const items = [
    "Ads or AdSense already enabled by the user",
    "Original useful content",
    "No prohibited content",
    "No ad-click encouragement",
    "Privacy, About, and Contact pages available",
    "Mobile-friendly layout",
    "Pinterest traffic is not misleading or incentivized"
  ];
  return (
    <>
      <PageHeader title="Ads readiness checklist" description="Review the site and post quality before sending Pinterest traffic to an ad-enabled Blogger site." />
      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
          <CardDescription>Use this before enabling automatic publishing.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((item) => (
            <label key={item} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
              <input type="checkbox" />
              {item}
            </label>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

