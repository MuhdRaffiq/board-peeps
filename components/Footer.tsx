import Image from "next/image";
import Link from "next/link";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/reviews", label: "Reviews" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/events", label: "Events" },
];

export function Footer() {
  return (
    <footer className="bg-[#07314a] text-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/logo.png" alt="" width={64} height={64} className="h-16 w-16 rounded-2xl bg-white object-contain p-1" />
          <div>
            <p className="font-display text-[20px] font-bold">Board Peeps</p>
            <p className="text-[15px] font-semibold">WhatsApp 011-1180 8838</p>
            <a href="https://www.instagram.com/boardpeeps_/" className="text-[15px] font-semibold underline underline-offset-4">
              @boardpeeps_ on Instagram
            </a>
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-1 text-[16px] font-extrabold">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-orange py-1.5">
              {l.label}
            </Link>
          ))}
          <Link href="/admin/login" className="hover:text-orange py-1.5 font-semibold">
            Organizer login
          </Link>
        </nav>
      </div>
    </footer>
  );
}
