import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { listBloggerBlogs } from "@/lib/services/blogger";

export const GET = route(async (req) => {
  const user = await requireUser();
  const accountId = new URL(req.url).searchParams.get("accountId") ?? "";
  const blogs = await listBloggerBlogs(accountId, user.id);
  return ok({ blogs });
});

