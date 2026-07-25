import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { z } from "zod";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, z.object({ postId: z.string().uuid(), style: z.string().default("clean editorial") }));
  const post = await prisma.post.findFirst({ where: { id: body.postId, userId: user.id } });
  if (!post) throw new AppError("POST_NOT_FOUND", "Post not found.", 404);
  const image = await prisma.blogImage.create({
    data: {
      userId: user.id,
      postId: post.id,
      prompt: `Create a ${body.style} blog image for "${post.title}".`,
      altText: `Image for ${post.title}`,
      provider: "gemini",
      status: "PROMPT_READY",
      generationMetadata: {
        pinterestImagePrompt: `Create a vertical 1000x1500 Pinterest image for "${post.title}".`
      }
    }
  });
  return ok({ image });
});

