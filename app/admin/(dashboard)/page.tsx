import { getAdminSlots } from "@/lib/get-admin-slots";
import { AdminSlotGrid } from "@/components/admin/AdminSlotGrid";

export const dynamic = "force-dynamic";

export default async function AdminSlotsPage() {
  const slots = await getAdminSlots();
  const days = Array.from(new Set(slots.map((s) => s.day))).sort();
  return <AdminSlotGrid slots={slots} days={days} />;
}
