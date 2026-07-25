import { OAuthButton } from "@/components/forms/oauth-button";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function BloggerPage() {
  return (
    <>
      <PageHeader title="Blogger connection" description="Connect Google/Blogger to publish generated posts and capture the Blogger post URL." />
      <Card>
        <CardHeader>
          <CardTitle>Google OAuth</CardTitle>
          <CardDescription>Requires Blogger permission to create posts on the selected blog.</CardDescription>
        </CardHeader>
        <CardContent>
          <OAuthButton provider="blogger" />
        </CardContent>
      </Card>
    </>
  );
}

