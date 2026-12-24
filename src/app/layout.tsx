import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Bifrost Jewellery", template: "%s | Bifrost Jewellery" },
  description: "Fine jewellery and custom pieces with natural and lab-grown diamonds, rubies, emeralds and sapphires.",
  // Pre-launch: remove when the store opens.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="font-sans text-base leading-relaxed antialiased">{children}</body>
    </html>
  );
}
