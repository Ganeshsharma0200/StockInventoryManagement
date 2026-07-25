import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function getImageId(ctx: unknown) {
  return (await (ctx as { params: Promise<{ imageId: string }> }).params).imageId;
}

export const PATCH = route(async (req, ctx) => {
  const user = await requireUser();
  const imageId = await getImageId(ctx);
  const body = await readJson(req, z.object({
    blogImageUrl: z.string().url().optional(),
    pinterestImageUrl: z.string().url().optional(),
    altText: z.string().min(4)
  }));
  const existing = await prisma.blogImage.findFirst({ where: { id: imageId, userId: user.id } });
  if (!existing) throw new Error("Image not found.");
  const image = await prisma.blogImage.update({
    where: { id: imageId },
    data: {
      blogImageUrl: body.blogImageUrl,
      pinterestImageUrl: body.pinterestImageUrl,
      altText: body.altText,
      status: "READY"
    }
  });
  return ok({ image });
});
