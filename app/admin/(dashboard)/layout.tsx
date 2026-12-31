import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { LogoutButton } from "@/components/admin/LogoutButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const [pendingCount, newRequests] = await Promise.all([
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.shopRequest.count({ where: { status: "NEW" } }),
  ]);

  return (
    <div className="bg-page min-h-screen">
      <header className="border-b-[1.5px] border-border bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image src="/logo.png" alt="Board Peeps" width={44} height={44} className="h-11 w-11 object-contain" />
              <div>
                <h1 className="font-display text-xl font-bold">The GM&apos;s Den</h1>
                <p className="text-ink-soft text-xs font-semibold">
                  {newRequests} new shop request{newRequests === 1 ? "" : "s"}, {pendingCount} booking
                  {pendingCount === 1 ? "" : "s"} waiting
                </p>
              </div>
            </div>
            <LogoutButton />
          </div>
          <AdminTabs />
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 py-6">{children}</main>
    </div>
  );
}
