import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SubmitForm } from "@/components/submit-form";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Manage defaults for language, tone, schedule, notifications, and SEO threshold." />
      <Card>
        <CardHeader>
          <CardTitle>Default settings</CardTitle>
          <CardDescription>These defaults apply to new projects and automation orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <SubmitForm
            endpoint="/api/user/settings"
            method="PATCH"
            label="Save default settings"
            payload={{
              defaultTimezone: "Asia/Kolkata",
              defaultLanguage: "English",
              defaultTone: "Helpful",
              defaultGeminiModel: "gemini-2.5-flash",
              emailNotifications: true,
              jobFailureNotifications: true,
              autoRetryEnabled: true,
              defaultMinSeoScore: 70,
              adsCheckRequired: true
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}

