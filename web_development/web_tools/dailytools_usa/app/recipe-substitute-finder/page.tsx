import { ToolShell } from "@/components/tools/tool-shell";
import { toolMap } from "@/data/tools";
import { ToolWidget } from "@/features/tools/tool-widgets";
import { toolMetadata } from "@/lib/seo/metadata";

const slug = "recipe-substitute-finder";
export const metadata = toolMetadata(slug);

export default function Page() {
  return <ToolShell tool={toolMap[slug]}><ToolWidget slug={slug} /></ToolShell>;
}
