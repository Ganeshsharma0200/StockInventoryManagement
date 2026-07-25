import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SubmitForm } from "@/components/submit-form";

export default function EditorPage() {
  return (
    <>
      <PageHeader title="Blog editor" description="Generate and review a Blogger-ready SEO post before publishing." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Generate draft</CardTitle>
            <CardDescription>Enter IDs from your project setup to create a draft package.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              The editor route is ready for generated posts. Use the API route `/api/ai/blogs/generate` from your project detail screen or API client.
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Manual API helper</CardTitle>
          </CardHeader>
          <CardContent>
            <SubmitForm
              endpoint="/api/ai/blogs/generate"
              label="Generate sample post"
              payload={{ projectId: "00000000-0000-0000-0000-000000000000", topic: "Sample topic", wordCount: 1000 }}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

