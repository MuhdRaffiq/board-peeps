"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin/requests", label: "Shop requests" },
  { href: "/admin/shop", label: "Shop games" },
  { href: "/admin", label: "Slots" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/games", label: "Library" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav className="bg-blue-tint flex w-max max-w-full gap-1 overflow-x-auto rounded-full p-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full px-4 py-2 text-sm font-extrabold whitespace-nowrap transition-colors ${
              active ? "bg-blue text-white" : "text-blue"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
