import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-cormorant" });
const jost = Jost({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jost" });

export const metadata: Metadata = {
  title: { default: "Consegne Reception · Cresta et Duc", template: "%s · Consegne Reception" },
  description: "Consegne di fine turno della reception.",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Consegne", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1C2A22" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
