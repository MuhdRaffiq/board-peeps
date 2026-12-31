import { prisma } from "@/lib/prisma";
import { RequestsView } from "@/components/admin/RequestsView";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  const [requests, events] = await Promise.all([
    prisma.shopRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { product: { select: { title: true, priceRM: true } } },
    }),
    prisma.siteEvent.groupBy({ by: ["type"], _count: true }),
  ]);
  const count = (type: string) => events.find((e) => e.type === type)?._count ?? 0;

  return (
    <RequestsView
      requests={requests.map((r) => ({
        id: r.id,
        createdAt: r.createdAt.toISOString(),
        status: r.status,
        title: r.product.title,
        listedRM: r.product.priceRM,
        customerName: r.customerName,
        customerPhone: r.customerPhone,
        deliveryArea: r.deliveryArea,
        customerNote: r.customerNote,
        supplier: r.supplier,
        costRM: r.costRM,
        soldRM: r.soldRM,
      }))}
      stats={[
        { label: "Game page visits", value: count("game_view") },
        { label: "Started a request", value: count("request_open") },
        { label: "Requests sent", value: requests.length },
        { label: "3D turns started", value: count("preview_start") },
        { label: "3D turns finished", value: count("preview_finish") },
        { label: "3D turn to game page", value: count("preview_to_game") },
      ]}
    />
  );
}
