import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateTopic, getGeminiApiKey } from "@/lib/services/gemini";
import { z } from "zod";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, z.object({
    projectId: z.string().uuid(),
    geminiAccountId: z.string().uuid().optional(),
    topic: z.string().optional()
  }));
  const project = await prisma.project.findFirstOrThrow({ where: { id: body.projectId, userId: user.id } });
  const apiKey = body.geminiAccountId ? await getGeminiApiKey(body.geminiAccountId, user.id) : "";
  const topic = await generateTopic({
    apiKey,
    niche: project.niche,
    topic: body.topic,
    targetAudience: project.targetAudience,
    language: project.language,
    tone: project.tone,
    wordCount: 1200,
    bloggerLabels: project.defaultKeywords
  });
  return ok(topic);
});

