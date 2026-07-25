import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { automationOrderSchema } from "@/lib/validation";

export const GET = route(async () => {
  const user = await requireUser();
  const items = await prisma.automationOrder.findMany({
    where: { userId: user.id },
    include: { project: true, pinterestBoard: true },
    orderBy: { createdAt: "desc" }
  });
  return ok({ items });
});

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, automationOrderSchema);
  const order = await prisma.automationOrder.create({
    data: {
      userId: user.id,
      projectId: body.projectId,
      name: body.name,
      geminiAccountId: body.geminiAccountId,
      bloggerAccountId: body.bloggerAccountId,
      pinterestAccountId: body.pinterestAccountId,
      bloggerBlogId: body.bloggerBlogId,
      pinterestBoardRowId: body.pinterestBoardRowId,
      pinterestBoardId: body.pinterestBoardId,
      topicSeed: body.topicSeed,
      keywordList: body.keywordList,
      contentLength: body.contentLength,
      minSeoScore: body.minSeoScore,
      autoPublish: body.autoPublish,
      draftMode: body.draftMode,
      automationStatus: "ACTIVE"
    }
  });
  await prisma.project.update({ where: { id: body.projectId }, data: { automationStatus: "ACTIVE", status: "ACTIVE" } });
  return ok({ order }, { status: 201 });
});

