import { prisma } from "@/lib/prisma";
import { GamesView } from "@/components/admin/GamesView";

export const dynamic = "force-dynamic";

export default async function AdminGamesPage() {
  const games = await prisma.game.findMany({ orderBy: [{ complexity: "asc" }, { title: "asc" }] });
  return <GamesView games={games} />;
}
