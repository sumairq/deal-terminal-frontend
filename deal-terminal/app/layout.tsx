import type { Metadata } from "next";
import { JetBrains_Mono, Libre_Caslon_Text } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const caslon = Libre_Caslon_Text({
  variable: "--font-caslon",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MERIDIAN & STERLING — Deal Desk Terminal",
  description:
    "Institutional deal terminal. Live positions, pipeline, settlements and RLS-scoped access ledger.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jetbrains.variable} ${caslon.variable} h-full`}
    >
      <body className="h-full">{children}</body>
    </html>
  );
}
