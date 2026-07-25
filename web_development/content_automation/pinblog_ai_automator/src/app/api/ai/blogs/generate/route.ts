import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { generateAndSaveBlog } from "@/lib/services/automation";
import { generateBlogSchema } from "@/lib/validation";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, generateBlogSchema);
  const result = await generateAndSaveBlog({
    userId: user.id,
    projectId: body.projectId,
    automationOrderId: body.automationOrderId,
    topic: body.topic,
    wordCount: body.wordCount
  });
  return ok({ post: result.post, seo: result.seo }, { status: 201 });
});

