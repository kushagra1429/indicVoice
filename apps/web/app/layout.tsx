
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IndicVoice | Voice AI Platform",
  description:
    "Multilingual speech intelligence and voice AI platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
