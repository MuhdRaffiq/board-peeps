"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Slots" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/games", label: "Games" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav className="bg-blue-tint flex w-max gap-1 rounded-full p-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full px-4 py-2 text-sm font-extrabold transition-colors ${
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
