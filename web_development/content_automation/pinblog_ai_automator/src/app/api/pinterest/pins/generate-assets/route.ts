import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generatePinterestAssets } from "@/lib/services/gemini";
import { AppError } from "@/lib/errors";
import { z } from "zod";

export const POST = route(async (req) => {
  const user = await requireUser();
  const { postId, pinterestBoardId } = await readJson(req, z.object({ postId: z.string().uuid(), pinterestBoardId: z.string() }));
  const post = await prisma.post.findFirst({ where: { id: postId, userId: user.id }, include: { project: true } });
  if (!post?.bloggerPostUrl) throw new AppError("BLOGGER_URL_MISSING", "Publish Blogger post first.", 400);
  const board = await prisma.pinterestBoard.findFirst({ where: { userId: user.id, pinterestBoardId } });
  const assets = await generatePinterestAssets({
    blogTitle: post.title,
    bloggerPostUrl: post.bloggerPostUrl,
    niche: post.project.niche,
    targetAudience: post.project.targetAudience,
    boardName: board?.name ?? pinterestBoardId
  });
  if (assets.destinationUrl !== post.bloggerPostUrl) {
    throw new AppError("DESTINATION_URL_MISMATCH", "Pinterest destination URL must match Blogger post URL.", 400);
  }
  return ok({ assets });
});

