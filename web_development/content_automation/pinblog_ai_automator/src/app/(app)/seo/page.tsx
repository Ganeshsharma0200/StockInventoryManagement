import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";

export default function SeoPage() {
  const checks = [
    "SEO title length",
    "Meta description length",
    "Focus keyword usage",
    "URL slug quality",
    "H1 usage",
    "H2/H3 structure",
    "FAQ section",
    "Image alt text",
    "Pinterest CTA",
    "Publish readiness"
  ];
  return (
    <>
      <PageHeader title="SEO checklist" description="Score generated posts before publishing them to Blogger." />
      <Card>
        <CardHeader>
          <CardTitle>Publish readiness</CardTitle>
          <CardDescription>Run `/api/ai/seo/generate` for a post to save score and suggestions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {checks.map((check) => (
            <div key={check} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <span className="text-sm text-slate-700">{check}</span>
              <StatusBadge status="pending" />
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

