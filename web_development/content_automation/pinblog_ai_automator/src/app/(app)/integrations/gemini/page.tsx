import { GeminiForm } from "@/components/forms/gemini-form";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function GeminiPage() {
  return (
    <>
      <PageHeader title="Gemini API settings" description="Save the Gemini key used for topic, SEO blog, image prompt, and Pinterest copy generation." />
      <Card>
        <CardHeader>
          <CardTitle>Connect Gemini</CardTitle>
          <CardDescription>Keys are encrypted before storage and never shown again.</CardDescription>
        </CardHeader>
        <CardContent>
          <GeminiForm />
        </CardContent>
      </Card>
    </>
  );
}

