import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { LibraryBrowser } from "@/components/LibraryBrowser";

export const metadata = {
  title: "Board Peeps — Game Library",
};

// The admin can add/edit games at any time — never prerender this.
export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const games = await prisma.game.findMany({ orderBy: [{ complexity: "asc" }, { title: "asc" }] });

  return (
    <Suspense>
      <LibraryBrowser games={games} />
    </Suspense>
  );
}
