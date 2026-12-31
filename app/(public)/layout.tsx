import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { canSeePreview } from "@/lib/preview-access";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header showPlay={await canSeePreview()} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
