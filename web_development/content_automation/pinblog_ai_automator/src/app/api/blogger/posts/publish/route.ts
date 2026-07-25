import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publishBloggerSchema } from "@/lib/validation";
import { insertImageIntoBloggerHtml } from "@/lib/services/image";
import { publishToBlogger } from "@/lib/services/blogger";
import { AppError } from "@/lib/errors";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, publishBloggerSchema);
  const post = await prisma.post.findFirst({ where: { id: body.postId, userId: user.id }, include: { blogImages: true } });
  if (!post) throw new AppError("POST_NOT_FOUND", "Post not found.", 404);
  if (post.bloggerPostId && post.bloggerPostUrl) return ok({ post });
  const image = post.blogImages[0];
  const html = image?.blogImageUrl ? insertImageIntoBloggerHtml(post.articleHtml, image.blogImageUrl, image.altText) : post.articleHtml;
  const published = await publishToBlogger({
    accountId: body.bloggerAccountId,
    userId: user.id,
    blogId: body.bloggerBlogId,
    title: post.title,
    html,
    labels: post.bloggerLabels,
    isDraft: body.isDraft
  });
  const updated = await prisma.post.update({
    where: { id: post.id },
    data: {
      articleHtml: html,
      bloggerAccountId: body.bloggerAccountId,
      bloggerBlogId: body.bloggerBlogId,
      bloggerPostId: published.bloggerPostId,
      bloggerPostUrl: published.bloggerPostUrl,
      publishedAt: published.publishedAt,
      status: "PUBLISHED"
    }
  });
  return ok({ post: updated });
});

