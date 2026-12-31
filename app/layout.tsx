import type { Metadata } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import { CartProvider } from "@/lib/cart-context";
import "./globals.css";

const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-baloo",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.boardpeeps.com"),
  title: { default: "Board Peeps | Heavy board games, reviewed", template: "%s | Board Peeps" },
  description: "Heavy board games from people who play them. Read our take, then ask us to get the game for you.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${baloo.variable} ${nunito.variable}`}>
      <body className="bg-page text-ink antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
