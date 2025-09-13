import type { Metadata } from "next";
import { Catamaran } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const catamaran = Catamaran({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Fiesto - The Party Game App",
  description: "The Party Game App",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <Analytics />
      <body className={catamaran.className}>{children}</body>
    </html>
  );
}
