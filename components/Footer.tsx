import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="Board Peeps" width={36} height={36} className="h-9 w-9 object-contain" />
          <div className="text-sm">
            <p className="font-extrabold">
              <span className="text-blue">Board</span> <span className="text-orange">Peeps</span>
              <span className="text-ink-soft font-semibold"> · 17–18 July</span>
            </p>
            <p className="text-ink-soft text-xs font-semibold">Eco Ardence · WhatsApp 011-1180 8838</p>
          </div>
        </div>
        <Link href="/admin/login" className="text-ink-soft text-xs font-bold hover:text-orange">
          Organizer login
        </Link>
      </div>
    </footer>
  );
}
