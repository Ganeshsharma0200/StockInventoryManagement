import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPinSchema } from "@/lib/validation";
import { createPinterestPin } from "@/lib/services/pinterest";
import { AppError } from "@/lib/errors";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, createPinSchema);
  const post = await prisma.post.findFirst({ where: { id: body.postId, userId: user.id } });
  if (!post?.bloggerPostUrl) throw new AppError("BLOGGER_URL_MISSING", "Publish Blogger post first.", 400);
  const created = await createPinterestPin({
    accountId: body.pinterestAccountId,
    userId: user.id,
    boardId: body.pinterestBoardId,
    title: body.title,
    description: `${body.description} ${body.hashtags.join(" ")}`.trim(),
    imageUrl: body.pinterestImageUrl,
    destinationUrl: post.bloggerPostUrl
  });
  const pin = await prisma.pinterestPin.create({
    data: {
      userId: user.id,
      projectId: post.projectId,
      postId: post.id,
      pinterestAccountId: body.pinterestAccountId,
      pinterestBoardId: body.pinterestBoardId,
      pinterestPinId: created.pinterestPinId,
      pinterestPinUrl: created.pinterestPinUrl,
      title: body.title,
      description: body.description,
      hashtags: body.hashtags,
      destinationUrl: post.bloggerPostUrl,
      pinterestImageUrl: body.pinterestImageUrl,
      mediaSource: { source_type: "image_url", url: body.pinterestImageUrl },
      status: "CREATED",
      publishedAt: new Date()
    }
  });
  return ok({ pin }, { status: 201 });
});

