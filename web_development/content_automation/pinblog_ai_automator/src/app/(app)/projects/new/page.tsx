import { ProjectForm } from "@/components/forms/project-form";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function NewProjectPage() {
  return (
    <>
      <PageHeader title="Create project" description="Define the niche, audience, tone, and defaults for one Blogger + Pinterest automation workspace." />
      <Card>
        <CardContent>
          <ProjectForm />
        </CardContent>
      </Card>
    </>
  );
}

