import { notFound } from "next/navigation";
import { getProducts } from "@/lib/get-products";
import { canSeePreview } from "@/lib/preview-access";
import { PlayTurn } from "@/components/play/PlayTurn";

export const metadata = {
  title: "Play a turn",
  description: "Try one guided turn on a 3D table.",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function PlayPage() {
  if (!(await canSeePreview())) notFound();
  const game = (await getProducts()).find((p) => p.hasPreview);
  if (!game) notFound();
  return <PlayTurn game={{ title: game.title, slug: game.slug, buying: game.availability === "AVAILABLE" }} />;
}
