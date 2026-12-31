"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export function ClearCartLink({ children }: { children: React.ReactNode }) {
  const { clear } = useCart();
  return (
    <Link href="/events" onClick={() => clear()} className="text-blue text-sm font-extrabold hover:text-orange">
      {children}
    </Link>
  );
}
