import { Image as ImageIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function ImagesPage() {
  return (
    <>
      <PageHeader title="Image prompt generator" description="Generate blog and Pinterest image prompts and save public image URLs." />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Image workflow</CardTitle>
          <CardDescription>The MVP uses public placeholder images unless you connect a storage/image provider.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="font-medium">Blog image</p>
            <p className="mt-1 text-sm text-slate-500">Inserted into Blogger HTML after generation.</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="font-medium">Pinterest image</p>
            <p className="mt-1 text-sm text-slate-500">Vertical 1000x1500 image URL for Pin creation.</p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
