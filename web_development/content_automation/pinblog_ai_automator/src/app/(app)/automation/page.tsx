import { AutomationForm } from "@/components/forms/automation-form";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function AutomationPage() {
  return (
    <>
      <PageHeader title="Automation order" description="Create the daily 9:00 AM IST run that generates, publishes, pins, and logs the workflow." />
      <Card>
        <CardHeader>
          <CardTitle>Daily 9:00 AM IST setup</CardTitle>
          <CardDescription>Use account IDs from integration pages. The cron route runs at 3:30 AM UTC.</CardDescription>
        </CardHeader>
        <CardContent>
          <AutomationForm />
        </CardContent>
      </Card>
    </>
  );
}

