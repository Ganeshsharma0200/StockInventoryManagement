import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, z.object({
    projectId: z.string().uuid(),
    postId: z.string().uuid().optional(),
    pinterestPinRowId: z.string().uuid().optional(),
    snapshotDate: z.string(),
    bloggerPageViews: z.number().int().min(0).default(0),
    pinterestImpressions: z.number().int().min(0).default(0),
    pinterestClicks: z.number().int().min(0).default(0),
    pinterestSaves: z.number().int().min(0).default(0)
  }));
  const snapshot = await prisma.analyticsSnapshot.create({
    data: {
      userId: user.id,
      projectId: body.projectId,
      postId: body.postId,
      pinterestPinRowId: body.pinterestPinRowId,
      snapshotDate: new Date(`${body.snapshotDate}T00:00:00Z`),
      bloggerPageViews: body.bloggerPageViews,
      pinterestImpressions: body.pinterestImpressions,
      pinterestClicks: body.pinterestClicks,
      pinterestSaves: body.pinterestSaves
    }
  });
  return ok({ snapshot }, { status: 201 });
});

