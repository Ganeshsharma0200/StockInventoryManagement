import { OAuthButton } from "@/components/forms/oauth-button";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function PinterestPage() {
  return (
    <>
      <PageHeader title="Pinterest connection" description="Connect Pinterest, list boards, and create Pins that link to Blogger post URLs." />
      <Card>
        <CardHeader>
          <CardTitle>Pinterest OAuth</CardTitle>
          <CardDescription>Requires board read and Pin write permissions.</CardDescription>
        </CardHeader>
        <CardContent>
          <OAuthButton provider="pinterest" />
        </CardContent>
      </Card>
    </>
  );
}

