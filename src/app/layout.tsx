import type { Metadata, Viewport } from "next";
import { Figtree, Young_Serif } from "next/font/google";
import "./globals.css";

// latin-ext: ş, ğ, İ gibi Türkçe karakterler için gerekli.
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin", "latin-ext"],
});

const youngSerif = Young_Serif({
  variable: "--font-young-serif",
  subsets: ["latin", "latin-ext"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Z ∞ A",
  description: "İkimize özel",
  // Özel site: arama motorları listelemesin.
  robots: { index: false, follow: false },
};

// Telefonda tarayıcı çubuğu da gece moru olsun.
export const viewport: Viewport = { themeColor: "#251c2e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${figtree.variable} ${youngSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
