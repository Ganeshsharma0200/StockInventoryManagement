import { ok, readJson, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const POST = route(async (req) => {
  const user = await requireUser();
  const body = await readJson(req, z.object({ projectId: z.string().uuid(), pinterestBoardRowId: z.string().uuid() }));
  const board = await prisma.pinterestBoard.findFirst({
    where: { id: body.pinterestBoardRowId, userId: user.id }
  });
  if (!board) throw new Error("Board not found.");
  await prisma.pinterestBoard.updateMany({
    where: { userId: user.id, pinterestAccountId: board.pinterestAccountId },
    data: { isSelected: false }
  });
  const selectedBoard = await prisma.pinterestBoard.update({
    where: { id: board.id },
    data: { isSelected: true }
  });
  return ok({ selectedBoard });
});

