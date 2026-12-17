import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import { artist } from "@/content/site";
import "./globals.css";

const display = Bebas_Neue({ variable: "--font-bebas", weight: "400", subsets: ["latin"] });
const sans = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${artist.name} | ${artist.role}`,
  description: `${artist.name}, ${artist.role.toLowerCase()}. ${artist.tagline}.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${display.variable} ${sans.variable} antialiased`}>
      <body className="bg-ink font-sans text-white">{children}</body>
    </html>
  );
}
