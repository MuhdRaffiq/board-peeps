"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header({ showPlay }: { showPlay: boolean }) {
  const pathname = usePathname();
  const nav = [
    { href: "/shop", label: "Shop" },
    { href: "/reviews", label: "Reviews" },
    ...(showPlay ? [{ href: "/play", label: "Play a turn" }] : []),
  ];

  return (
    <header className="border-border sticky top-0 z-40 border-b-[1.5px] bg-white">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2" aria-label="Board Peeps home">
          <Image src="/logo.png" alt="" width={52} height={52} className="h-[52px] w-[52px] object-contain" priority />
          <span className="font-display hidden text-[20px] font-bold sm:inline">
            <span className="text-blue">Board</span> <span className="text-orange">Peeps</span>
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 sm:gap-1.5">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2.5 text-[16px] font-extrabold whitespace-nowrap sm:px-4 ${
                  active ? "bg-blue-dark text-white" : "hover:text-blue"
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
