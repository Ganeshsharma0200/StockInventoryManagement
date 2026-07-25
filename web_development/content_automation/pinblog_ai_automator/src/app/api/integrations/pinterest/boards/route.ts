import { ok, route } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { listPinterestBoards } from "@/lib/services/pinterest";

export const GET = route(async (req) => {
  const user = await requireUser();
  const accountId = new URL(req.url).searchParams.get("accountId") ?? "";
  const boards = await listPinterestBoards(accountId, user.id);
  const cached = await Promise.all(
    boards.map((board) =>
      prisma.pinterestBoard.upsert({
        where: {
          pinterestAccountId_pinterestBoardId: {
            pinterestAccountId: accountId,
            pinterestBoardId: board.id
          }
        },
        update: { name: board.name, description: board.description, url: board.url, privacy: board.privacy, lastSyncedAt: new Date() },
        create: {
          userId: user.id,
          pinterestAccountId: accountId,
          pinterestBoardId: board.id,
          name: board.name,
          description: board.description,
          url: board.url,
          privacy: board.privacy,
          lastSyncedAt: new Date()
        }
      })
    )
  );
  return ok({ boards: cached });
});

