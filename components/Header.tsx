"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Book seats" },
  { href: "/library", label: "Game Library" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-border bg-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Board Peeps" width={52} height={52} className="h-[52px] w-[52px] object-contain" priority />
          <span className="font-display text-[19px] font-bold">
            <span className="text-blue">Board</span> <span className="text-orange">Peeps</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full bg-blue-tint p-1">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-extrabold transition-colors ${
                  active ? "bg-blue text-white" : "text-blue hover:text-blue-hover"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
