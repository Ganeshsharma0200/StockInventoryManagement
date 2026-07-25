import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SubmitForm } from "@/components/submit-form";

export default function PinterestBoardsPage() {
  return (
    <>
      <PageHeader title="Pinterest board selection" description="Sync boards from Pinterest, then save the board ID used by automation orders." />
      <Card>
        <CardHeader>
          <CardTitle>Board sync</CardTitle>
          <CardDescription>Use `/api/integrations/pinterest/boards?accountId=...` to fetch boards, then select one for the project.</CardDescription>
        </CardHeader>
        <CardContent>
          <SubmitForm
            endpoint="/api/integrations/pinterest/boards/select"
            label="Save sample board selection"
            payload={{
              projectId: "00000000-0000-0000-0000-000000000000",
              pinterestBoardRowId: "00000000-0000-0000-0000-000000000000"
            }}
          />
        </CardContent>
      </Card>
    </>
  );
}

